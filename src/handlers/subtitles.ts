import Formats from "src/Formats.ts";
import type { FileData, FileFormat, FormatHandler } from "../FormatHandler.ts";
import type { ConvertContext } from "src/ui/ProgressStore.ts";
import FFmpegHandler from "./FFmpeg.ts";

export default class subtitlesHandler implements FormatHandler {
  public readonly name = "subtitles";
  public supportedFormats = [
    Formats.SRT.builder("srt").fromTo(),
    Formats.VTT.builder("webvtt").fromTo(),
    Formats.ASS.builder("ass").fromTo(),
    // Keep SRT timestamps and use FFmpeg's plain text encoder to strip styling.
    Formats.TEXT.builder("srt").to(),
  ];
  public ready = false;
  public abortable = true;
  #ffmpeg = new FFmpegHandler();

  async init() {
    this.ready = true;
  }

  async doConvert(
    inputFiles: FileData[],
    inputFormat: FileFormat,
    outputFormat: FileFormat,
    ctx?: ConvertContext,
  ): Promise<FileData[]> {
    const args = outputFormat.mime === "text/plain" ? ["-c:s", "text"] : undefined;
    const outputs: FileData[] = [];
    // FFmpeg concatenates multiple inputs, so convert each subtitle file separately.
    for (const file of inputFiles) {
      const files = await this.#ffmpeg.doConvertWithArgs(
        [file],
        inputFormat,
        outputFormat,
        args,
        ctx,
      );
      outputs.push(...files);
    }
    return outputs;
  }
}
