import { constants } from "node:fs";
import { type FileHandle, open } from "node:fs/promises";

const invalid = "No usable MP4 or MOV duration. Check the file or omit --file for a text pitch.";

// Positional reads skip media data even when the movie header follows a multi-GB box.
// Cap both the number of boxes and each read. Never allocate from an on-disk length.
// https://developer.apple.com/documentation/quicktime-file-format/atoms
async function readAt(file: FileHandle, position: number, size: number, end: number) {
  if (end - position < size) throw Error(invalid);
  const buffer = Buffer.alloc(size);
  const { bytesRead } = await file.read(buffer, 0, size, position);
  if (bytesRead !== size) throw Error(invalid);
  return buffer;
}

async function findBox(file: FileHandle, type: string, start: number, end: number) {
  let position = start;
  for (let count = 0; count < 128 && position < end; count++) {
    const header = await readAt(file, position, 8, end);
    const length = header.readUInt32BE();
    const headerSize = length === 1 ? 16 : 8;
    let size = length || end - position;
    if (length === 1) {
      const extended = await readAt(file, position + 8, 8, end);
      size = Number(extended.readBigUInt64BE());
    }
    if (!Number.isSafeInteger(size) || size < headerSize || size > end - position)
      throw Error(invalid);
    if (header.toString("latin1", 4, 8) === type) {
      return { start: position + headerSize, end: position + size };
    }
    position += size;
  }
  throw Error(invalid);
}

/** Read only the file's declared movie duration. Does not decode audio or video. */
export async function readMovieDuration(path: string): Promise<number> {
  const file = await open(path, constants.O_RDONLY | constants.O_NONBLOCK);
  try {
    const stat = await file.stat();
    if (!stat.isFile() || !Number.isSafeInteger(stat.size)) throw Error(invalid);
    const movie = await findBox(file, "moov", 0, stat.size);
    const box = await findBox(file, "mvhd", movie.start, movie.end);
    // FullBox version, flags, creation and modification times precede the time scale.
    const version = (await readAt(file, box.start, 1, box.end)).readUInt8();
    if (version !== 0 && version !== 1) throw Error(invalid);
    const wide = version === 1;
    const timing = await readAt(file, box.start + (wide ? 20 : 12), wide ? 12 : 8, box.end);
    const scale = timing.readUInt32BE();
    const ticks = wide ? Number(timing.readBigUInt64BE(4)) : timing.readUInt32BE(4);
    if (!scale || !Number.isSafeInteger(ticks) || !ticks || (!wide && ticks === 0xffffffff))
      throw Error(invalid);
    return ticks / scale;
  } finally {
    await file.close();
  }
}
