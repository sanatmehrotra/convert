import { convert } from "mhtml-to-html";
import Formats from "src/Formats.ts";
import type { FileData, FileFormat, FormatHandler } from "../FormatHandler.ts";
import { changeExt, encode } from "src/common/index.ts";

export default class mhtmlHandler implements FormatHandler {
  public readonly name = "mhtml";
  public supportedFormats = [
    Formats.MHTML.builder("mhtml").from(),
    { ...Formats.MHTML.builder("mht").from(), extension: "mht" },
    Formats.HTML.builder("html").to(),
  ];
  public ready = false;

  async init() {
    this.ready = true;
  }

  async doConvert(
    inputFiles: FileData[],
    inputFormat: FileFormat,
    outputFormat: FileFormat,
  ): Promise<FileData[]> {
    const files: FileData[] = [];
    for (const file of inputFiles) {
      const page = await convert(file.bytes, { fetchMissingResources: false });
      files.push({ name: changeExt(file.name, outputFormat.extension), bytes: encode(page.data) });
    }
    return files;
  }
}
