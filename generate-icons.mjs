import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

function createCrcTable() {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      if (c & 1) {
        c = 0xedb88320 ^ (c >>> 1);
      } else {
        c = c >>> 1;
      }
    }
    table[n] = c;
  }
  return table;
}

const crcTable = createCrcTable();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = data.length;
  const chunk = Buffer.alloc(12 + len);
  chunk.writeUInt32BE(len, 0);
  chunk.write(type, 4);
  data.copy(chunk, 8);
  const typeAndData = chunk.subarray(4, 8 + len);
  chunk.writeUInt32BE(crc32(typeAndData), 8 + len);
  return chunk;
}

function generatePng(size) {
  const width = size;
  const height = size;
  const rawData = Buffer.alloc(height * (1 + width * 4));

  for (let y = 0; y < height; y++) {
    const rowOffset = y * (1 + width * 4);
    rawData[rowOffset] = 0; // Filter: None

    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;
      const nx = (x / width) * 2 - 1;
      const ny = (y / height) * 2 - 1;
      const dist = Math.sqrt(nx * nx + ny * ny);

      // Background: Experia Royal Deep Blue gradient #1D4ED8 to #2563EB
      let r = 29 + Math.floor((37 - 29) * (y / height));
      let g = 78 + Math.floor((99 - 78) * (y / height));
      let b = 216 + Math.floor((235 - 216) * (y / height));
      let a = 255;

      // Stylized central beacon / E motif
      // Center box coordinates
      const cx = x / width;
      const cy = y / height;

      // Central white icon (E / graduation cap / diamond)
      const inVerticalBar = cx >= 0.28 && cx <= 0.40 && cy >= 0.28 && cy <= 0.72;
      const inTopBar = cx >= 0.28 && cx <= 0.72 && cy >= 0.28 && cy <= 0.40;
      const inMidBar = cx >= 0.28 && cx <= 0.62 && cy >= 0.45 && cy <= 0.55;
      const inBotBar = cx >= 0.28 && cx <= 0.72 && cy >= 0.60 && cy <= 0.72;
      
      // Star / spark at top right (x: 0.74, y: 0.26)
      const dxSpark = Math.abs(cx - 0.75);
      const dySpark = Math.abs(cy - 0.26);
      const inSpark = (dxSpark < 0.08 && dySpark < 0.02) || (dySpark < 0.08 && dxSpark < 0.02);

      if (inVerticalBar || inTopBar || inMidBar || inBotBar || inSpark) {
        // Bright crisp white with subtle cyan accent
        r = 255;
        g = inSpark ? 230 : 255;
        b = inSpark ? 100 : 255;
        a = 255;
      }

      rawData[pxOffset] = r;
      rawData[pxOffset + 1] = g;
      rawData[pxOffset + 2] = b;
      rawData[pxOffset + 3] = a;
    }
  }

  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // Bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; // Compression
  ihdr[11] = 0; // Filter
  ihdr[12] = 0; // Interlace

  const ihdrChunk = makeChunk('IHDR', ihdr);
  const idatChunk = makeChunk('IDAT', zlib.deflateSync(rawData));
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([sig, ihdrChunk, idatChunk, iendChunk]);
}

const iconsDir = path.resolve('public', 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

fs.writeFileSync(path.join(iconsDir, 'icon-192.png'), generatePng(192));
fs.writeFileSync(path.join(iconsDir, 'icon-512.png'), generatePng(512));
console.log('Successfully generated public/icons/icon-192.png and public/icons/icon-512.png');
