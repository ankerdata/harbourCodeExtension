import { exec, spawn, ChildProcess } from "child_process";
import * as fs from "fs";
import * as net from "net";
import * as os from "os";
import * as path from "path";

/**
 * End-to-end checks of the call stack test/dbg_lib.prg reports to the
 * adapter. These run a real Harbour program, so they need a Harbour toolchain:
 * set HB_DBG_TEST_HBMK2 to a command that runs hbmk2 with its C compiler
 * environment ready (for MSVC, a .bat that calls vcvarsall.bat and then
 * `hbmk2 %*`). Without it the suite is skipped, as it is in CI.
 *
 * This file plays the adapter's side of the socket protocol described in
 * test/debugger.md.
 */
const HBMK2 = process.env.HB_DBG_TEST_HBMK2;
const describeHarbour = HBMK2 ? describe : describe.skip;

const REPO = path.resolve(__dirname, "..", "..");
const DBG_LIB = path.join(REPO, "test", "dbg_lib.prg");
const FIXTURES = path.join(__dirname, "fixtures", "dbglib");
const BUILD_TIMEOUT = 300_000;
const REPLY_TIMEOUT = 20_000;

/** Line-oriented view of the program's side of the debug socket. */
class DebugeeLink {
  private buffer = "";
  private lines: string[] = [];
  private waiters: Array<() => void> = [];
  closed = false;

  constructor(readonly socket: net.Socket) {
    socket.on("data", (data) => {
      this.buffer += data.toString();
      let eol: number;
      while ((eol = this.buffer.indexOf("\r\n")) >= 0) {
        this.lines.push(this.buffer.substring(0, eol));
        this.buffer = this.buffer.substring(eol + 2);
      }
      this.wake();
    });
    socket.on("close", () => {
      this.closed = true;
      this.wake();
    });
    // A reset when the program is killed after a failed test is expected;
    // the waiters learn about it through "close".
    socket.on("error", () => { });
  }

  private wake(): void {
    const waiters = this.waiters;
    this.waiters = [];
    waiters.forEach((w) => w());
  }

  send(text: string): void {
    this.socket.write(text);
  }

  /** Next line, discarding any before it that `skip` matches. */
  async next(skip: (line: string) => boolean = () => false): Promise<string> {
    const deadline = Date.now() + REPLY_TIMEOUT;
    for (; ;) {
      while (this.lines.length > 0) {
        const line = this.lines.shift() as string;
        if (!skip(line)) return line;
      }
      if (this.closed) throw new Error("debugee closed the socket");
      const left = deadline - Date.now();
      if (left <= 0) throw new Error("timed out waiting for the debugee");
      await new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, left);
        this.waiters.push(() => {
          clearTimeout(timer);
          resolve();
        });
      });
    }
  }

  async expect(prefix: string): Promise<string> {
    const line = await this.next((l) => !l.startsWith(prefix));
    return line;
  }
}

interface Frame {
  module: string;
  line: number;
  func: string;
}

async function requestStack(link: DebugeeLink): Promise<Frame[]> {
  link.send("STACK\r\n");
  const header = await link.expect("STACK ");
  const count = parseInt(header.substring(6), 10);
  const frames: Frame[] = [];
  for (let i = 0; i < count; i++) {
    const [module, line, func] = (await link.next()).split(":");
    frames.push({
      module: path.basename(module.replace(/\\/g, "/")).toLowerCase(),
      line: parseInt(line, 10),
      func,
    });
  }
  return frames;
}

/** Names and values of the locals of 1-based stack frame `frame`. */
async function requestLocals(
  link: DebugeeLink,
  frame: number,
): Promise<Array<{ name: string; value: string }>> {
  link.send(`LOCALS\r\n${frame}:1:0\r\n`);
  await link.expect("LOCALS ");
  const locals: Array<{ name: string; value: string }> = [];
  for (; ;) {
    const line = await link.next();
    if (line === "END") return locals;
    // LOC:frame:index::name:type:value
    const parts = line.split(":");
    locals.push({ name: parts[4], value: parts.slice(6).join(":") });
  }
}

function run(command: string, args: string[], cwd: string): Promise<string> {
  return new Promise((resolve, reject) => {
    exec(
      [`"${command}"`, ...args].join(" "),
      { cwd, timeout: BUILD_TIMEOUT, windowsHide: true },
      (error, stdout, stderr) => {
        if (error) {
          reject(new Error(`${command} failed:\n${stdout}\n${stderr}`));
        } else {
          resolve(stdout);
        }
      },
    );
  });
}

describeHarbour("dbg_lib call stack against a real Harbour program", () => {
  let server: net.Server;
  let port: number;
  let workDir: string;
  let exe: string;

  beforeAll(async () => {
    server = net.createServer();
    await new Promise<void>((resolve) =>
      server.listen(0, "127.0.0.1", () => resolve()),
    );
    port = (server.address() as net.AddressInfo).port;
    workDir = fs.mkdtempSync(path.join(os.tmpdir(), "hbdbg-"));
    const output = path.join(workDir, "dbgstack");
    exe = output + (process.platform === "win32" ? ".exe" : "");
    fs.mkdirSync(path.join(workDir, "obj"));
    await run(
      HBMK2 as string,
      [
        "main.prg",
        "foo.prg",
        "bar.prg",
        "baz.prg",
        `"${DBG_LIB}"`,
        "-b",
        "-mt",
        "-q",
        `-prgflag=-DDBG_PORT=${port}`,
        `-workdir="${path.join(workDir, "obj")}"`,
        `-o"${output}"`,
      ],
      FIXTURES,
    );
  }, BUILD_TIMEOUT);

  // A failed expectation leaves the program parked in the debugger with its
  // socket open: kill it, or server.close() never completes.
  const running: Array<{ link?: DebugeeLink; child: ChildProcess }> = [];

  afterEach(() => {
    for (const { link, child } of running.splice(0)) {
      link?.socket.destroy();
      if (child.exitCode === null) child.kill();
    }
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    fs.rmSync(workDir, { recursive: true, force: true });
  });

  /**
   * Starts the program, completes the handshake, sets `breakpoints`, lets it
   * run, and resolves once it has stopped on one of them.
   */
  async function runToBreakpoint(
    breakpoints: string[],
  ): Promise<{ link: DebugeeLink; child: ChildProcess }> {
    const connected = new Promise<net.Socket>((resolve) =>
      server.once("connection", resolve),
    );
    const child = spawn(exe, [], { cwd: workDir, windowsHide: true, stdio: "ignore" });
    const entry: { link?: DebugeeLink; child: ChildProcess } = { child };
    running.push(entry);
    const link = new DebugeeLink(await connected);
    entry.link = link;
    await link.next(); // executable
    await link.next(); // process id
    link.send("HELLO\r\n");
    await link.expect("STOP:");
    for (const bp of breakpoints) {
      link.send(`BREAKPOINT\r\n+:${bp}\r\n`);
      const reply = await link.expect("BREAK:");
      expect(reply).not.toMatch(/:-1:/);
    }
    link.send("GO\r\n");
    expect(await link.expect("STOP:")).toBe("STOP:break");
    return { link, child };
  }

  async function finish(link: DebugeeLink, child: ChildProcess): Promise<void> {
    const exited = new Promise<void>((resolve) => child.once("exit", () => resolve()));
    link.send("GO\r\n");
    await exited;
  }

  const TEST_TIMEOUT = 60_000;

  // Foo() and Bar() are unwound by a BREAK. The VM still notifies the
  // debugger that they ended, but the PRG hook cannot act on it while the
  // BREAK is pending, so their frames are never popped from aStack. Baz() is
  // then called at the depth Foo() had: its frame, not Foo's, is the one the
  // debugger must report.
  it("reports the module of a function called after a BREAK unwound its predecessor", async () => {
    const { link, child } = await runToBreakpoint(["baz.prg:4"]);

    const stack = await requestStack(link);
    expect(stack[0]).toEqual({ module: "baz.prg", line: 4, func: "BAZ" });
    expect(stack[1]).toEqual({ module: "main.prg", line: 7, func: "MAIN" });

    await finish(link, child);
  }, TEST_TIMEOUT);

  it("reports the locals of a function called after a BREAK unwound its predecessor", async () => {
    const { link, child } = await runToBreakpoint(["baz.prg:4"]);

    const locals = await requestLocals(link, 1);
    expect(locals).toEqual([
      { name: "NBAZ1", value: "10" },
      { name: "NBAZ2", value: "20" },
      { name: "CBAZ", value: '"baz"' },
    ]);

    await finish(link, child);
  }, TEST_TIMEOUT);

  it("reports the caller once the call after the BREAK has returned", async () => {
    const { link, child } = await runToBreakpoint(["baz.prg:4", "main.prg:8"]);

    link.send("GO\r\n");
    expect(await link.expect("STOP:")).toBe("STOP:break");
    const stack = await requestStack(link);
    expect(stack[0]).toEqual({ module: "main.prg", line: 8, func: "MAIN" });
    expect(await requestLocals(link, 1)).toEqual([
      { name: "CMAIN", value: '"main"' },
    ]);

    await finish(link, child);
  }, TEST_TIMEOUT);

  it("reports the caller's own locals after a BREAK", async () => {
    const { link, child } = await runToBreakpoint(["baz.prg:4"]);

    const locals = await requestLocals(link, 2);
    expect(locals).toEqual([{ name: "CMAIN", value: '"main"' }]);

    await finish(link, child);
  }, TEST_TIMEOUT);

  it("lets the program finish when the debugger disappears", async () => {
    const { link, child } = await runToBreakpoint(["baz.prg:4"]);

    const exited = new Promise<void>((resolve) => child.once("exit", () => resolve()));
    // a closed editor does not answer the program when it tries to connect again
    const refuse = (socket: net.Socket) => socket.destroy();
    server.on("connection", refuse);
    link.socket.destroy(); // no DISCONNECT, as when the editor is closed
    await exited;
    server.off("connection", refuse);
  }, TEST_TIMEOUT);
});
