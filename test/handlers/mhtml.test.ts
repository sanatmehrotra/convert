import { expect, test } from "bun:test";
import { decode, encode } from "../../src/common/index.ts";
import { detectFormats } from "../../src/detectFormat.ts";
import mhtmlHandler from "../../src/handlers/mhtml.ts";

const handler = new mhtmlHandler();
const [mhtml, mht, html] = handler.supportedFormats;

const archive = encode(
  [
    "MIME-Version: 1.0",
    'Content-Type: multipart/related; boundary="page"',
    "",
    "--page",
    "Content-Type: text/html; charset=utf-8",
    "Content-Location: https://example.org/index.html",
    "",
    '<html><body><h1>Hello</h1><img src="logo.gif"></body></html>',
    "--page",
    "Content-Type: image/gif",
    "Content-Transfer-Encoding: base64",
    "Content-Location: https://example.org/logo.gif",
    "",
    "R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==",
    "--page--",
    "",
  ].join("\r\n"),
);

test("recognizes both web archive extensions without a browser MIME type", () => {
  for (const format of [mhtml, mht]) {
    const file = { name: `page.${format.extension}` };
    expect(detectFormats(file, handler.supportedFormats)).toEqual([format]);
  }
});

test("creates one standalone HTML file per web archive", async () => {
  const files = ["one.mhtml", "two.mhtml"].map((name) => ({ name, bytes: archive }));
  const outputs = await handler.doConvert(files, mhtml, html);
  expect(outputs.map((file) => file.name)).toEqual(["one.html", "two.html"]);
  for (const file of outputs) {
    const page = decode(file.bytes);
    expect(page).toContain("<h1>Hello</h1>");
    expect(page).toContain("data:image/gif;base64,R0lGODlh");
  }
});

test("rejects input without an HTML page", async () => {
  const file = { name: "broken.mht", bytes: encode("not a web archive") };
  await expect(handler.doConvert([file], mht, html)).rejects.toThrow();
});
