/**
 * GIF encoding worker (Phase 13 §5). Frames arrive as transferable RGBA
 * buffers; encoding runs off the main thread so the UI stays responsive.
 */
import { GIFEncoder, quantize, applyPalette } from "gifenc";

export interface GifFrameMessage {
  type: "frame";
  buffer: ArrayBuffer;
  width: number;
  height: number;
  /** Per-frame delay in ms. */
  delay: number;
}

export interface GifFinishMessage {
  type: "finish";
}

export type GifWorkerMessage = GifFrameMessage | GifFinishMessage;

const encoder = GIFEncoder();

function handleMessage(msg: GifFrameMessage) {
  const rgba = new Uint8ClampedArray(msg.buffer);
  // 256-color palette per frame — good quality, simple, fast.
  const palette = quantize(rgba, 256);
  const index = applyPalette(rgba, palette);
  encoder.writeFrame(index, msg.width, msg.height, { palette, delay: msg.delay });
}

self.onmessage = (e: MessageEvent<GifWorkerMessage>) => {
  const msg = e.data;
  try {
    if (msg.type === "frame") {
      handleMessage(msg);
    } else if (msg.type === "finish") {
      encoder.finish();
      const bytes = encoder.bytes();
      const buffer = bytes.buffer.slice(
        bytes.byteOffset,
        bytes.byteOffset + bytes.byteLength,
      ) as ArrayBuffer;
      (self as unknown as Worker).postMessage({ type: "done", buffer }, [buffer]);
    }
  } catch (err) {
    (self as unknown as Worker).postMessage({
      type: "error",
      message: err instanceof Error ? err.message : String(err),
    });
  }
};
