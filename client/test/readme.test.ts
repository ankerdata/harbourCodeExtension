import * as fs from "fs";
import * as path from "path";

const root = path.resolve(__dirname, "../..");
const readme = fs.readFileSync(path.join(root, "client/README.md"), "utf8");

// The Marketplace shows this README with absolute addresses of files of the
// repository: a renamed or removed file is a broken picture that no build notices.
describe("README media", () => {
  const files = [
    ...readme.matchAll(/(?:\/main\/|\/blob\/main\/)(docs\/public\/motion\/[\w.-]+)/g),
  ].map((m) => m[1]);

  it("has a picture, a video and an animation for each feature", () => {
    const names = (suffix: string) =>
      files.filter((f) => f.endsWith(suffix)).map((f) => path.basename(f, suffix)).sort();
    expect(names(".card.jpg").length).toBeGreaterThan(0);
    expect(names(".en.mp4")).toEqual(names(".card.jpg"));
    expect(names(".en.gif")).toEqual(names(".card.jpg"));
  });

  it("points only to files that exist", () => {
    expect(files.filter((f) => !fs.existsSync(path.join(root, f)))).toEqual([]);
  });
});
