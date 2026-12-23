import * as fs from "fs";
import * as path from "path";

/**
 * test/dbg_lib.prg is compiled together with the program of the user, which may
 * be built with xHarbour. CI has no xHarbour, so these tests look at the source
 * for what its compiler and linker do not accept.
 */
const SOURCE = fs
  .readFileSync(path.resolve(__dirname, "..", "..", "test", "dbg_lib.prg"), "latin1")
  .replace(/\r\n/g, "\n");

/**
 * The lines xHarbour compiles: what the tests of `__XHARBOUR__` keep out of it
 * is removed, both in the Harbour and in the C parts of the file.
 */
function xHarbourLines(source: string): string[] {
  const kept: string[] = [];
  // one entry per open #if: `skip` while xHarbour does not compile its lines
  const open: Array<{ skip: boolean; aboutXHarbour: boolean }> = [];
  for (const line of source.split("\n")) {
    const text = line.trim();
    if (/^#\s*if/.test(text)) {
      const skip = /^#\s*ifndef\s+__XHARBOUR__|!\s*defined\(\s*__XHARBOUR__\s*\)/.test(text);
      open.push({ skip, aboutXHarbour: /__XHARBOUR__/.test(text) });
    } else if (/^#\s*else/.test(text)) {
      const block = open[open.length - 1];
      if (block.aboutXHarbour) block.skip = !block.skip;
    } else if (/^#\s*endif/.test(text)) {
      open.pop();
    } else if (!open.some((block) => block.skip)) {
      kept.push(text);
    }
  }
  return kept;
}

describe("dbg_lib.prg built with xHarbour", () => {
  const lines = xHarbourLines(SOURCE);

  it("declares no THREAD STATIC", () => {
    expect(lines.filter((l) => /^THREAD\s+STATIC/i.test(l))).toEqual([]);
  });

  it("does not include hbthread.h", () => {
    expect(lines.filter((l) => l.startsWith("#include <hbthread.h>"))).toEqual([]);
  });

  it("writes no HB_FUNC( __DBGSENDMSG ) that xHarbour would register", () => {
    // xHarbour reads every HB_FUNC of a dump block, even inside #ifdef
    expect(SOURCE).not.toMatch(/HB_FUNC\(\s*__DBGSENDMSG\s*\)/);
  });

  it("leaves the read loop when the connection is gone", () => {
    expect(SOURCE).toMatch(
      /tmp := hb_inetRecvLine[^\n]*\n(\s*\/\/[^\n]*\n)*\s*if empty\(tmp\) \.and\. hb_inetErrorCode[^\n]*\n\s*exit/,
    );
  });
});
