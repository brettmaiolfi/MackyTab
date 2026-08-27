import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

function createPng(size, r, g, b) {
  const width = size;
  const height = size;
  
  // PNG Signature
  const sig = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  
  // IHDR
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // Bit depth
  ihdr[9] = 2; // Color type: Truecolor (RGB)
  ihdr[10] = 0; // Compression
  ihdr[11] = 0; // Filter
  ihdr[12] = 0; // Interlace

  const ihdrChunk = createChunk('IHDR', ihdr);

  // Raw Image Data (filter byte + RGB)
  const rowSize = 1 + width * 3;
  const imgData = Buffer.alloc(height * rowSize);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    imgData[rowOffset] = 0; // Filter type 0 (None)
    for (let x = 0; x < width; x++) {
      const pixelOffset = rowOffset + 1 + x * 3;
      // Draw a neat cyan to violet gradient with rounded border effect
      const distFromCenter = Math.hypot(x - width/2, y - height/2) / (width/2);
      if (distFromCenter > 0.9) {
        imgData[pixelOffset] = 15;     // dark background
        imgData[pixelOffset + 1] = 23;
        imgData[pixelOffset + 2] = 42;
      } else {
        // gradient
        const t = x / width;
        imgData[pixelOffset] = Math.floor(59 * (1 - t) + 139 * t);   // R
        imgData[pixelOffset + 1] = Math.floor(130 * (1 - t) + 92 * t); // G
        imgData[pixelOffset + 2] = Math.floor(246 * (1 - t) + 246 * t); // B
      }
    }
  }

  const compressedData = zlib.deflateSync(imgData);
  const idatChunk = createChunk('IDAT', compressedData);
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([sig, ihdrChunk, idatChunk, iendChunk]);
}

function createChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  
  const checksum = crc32(Buffer.concat([typeBuf, data]));
  crcBuf.writeUInt32BE(checksum >>> 0, 0);

  return Buffer.concat([length, typeBuf, data, crcBuf]);
}

function crc32(buf) {
  let crc = -1;
  for (let i = 0; i < buf.length; i++) {
    let byte = buf[i];
    for (let j = 0; j < 8; j++) {
      let bit = (byte ^ crc) & 1;
      crc = (crc >>> 1) ^ (bit ? 0xEDB88320 : 0);
      byte >>>= 1;
    }
  }
  return (crc ^ -1) >>> 0;
}

const iconsDir = path.join(process.cwd(), 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

fs.writeFileSync(path.join(iconsDir, 'icon16.png'), createPng(16, 59, 130, 246));
fs.writeFileSync(path.join(iconsDir, 'icon48.png'), createPng(48, 59, 130, 246));
fs.writeFileSync(path.join(iconsDir, 'icon128.png'), createPng(128, 59, 130, 246));

console.log('Successfully generated icons/icon16.png, icons/icon48.png, icons/icon128.png');
