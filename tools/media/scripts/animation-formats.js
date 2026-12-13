'use strict';

const animationFormats = (() => {
  const ascii = text => new TextEncoder().encode(text);
  const le = (n, length = 4) => Uint8Array.from({ length }, (_, i) => n >>> (8 * i));
  function chunk(tag, ...parts) {
    const body = new Blob(parts);
    return new Blob([ascii(tag), le(body.size), body, new Uint8Array(body.size % 2)]);
  }

  function webp(width, height) {
    const dimensions = [le(width - 1, 3), le(height - 1, 3)];
    const chunks = [
      chunk('VP8X', le(2), ...dimensions), // animation flag
      chunk('ANIM', new Uint8Array(6)) // loop forever
    ];
    return {
      async add(canvas, delay) {
        const still = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 1));
        if (still?.type !== 'image/webp') throw Error('浏览器不支持 WebP 编码，请改用 GIF');
        // Keep only the encoded opaque image inside each full-canvas ANMF.
        const data = new DataView(await still.arrayBuffer());
        for (let i = 12; i + 8 <= data.byteLength;) {
          const tag = String.fromCharCode(...new Uint8Array(data.buffer, i, 4));
          const size = data.getUint32(i + 4, true);
          const end = i + 8 + size + size % 2;
          if (tag === 'VP8 ') throw Error('当前浏览器只提供有损 WebP，请使用新版 Chrome 或 Edge');
          if (tag === 'VP8L') {
            chunks.push(chunk('ANMF', new Uint8Array(6), ...dimensions, le(delay, 3), Uint8Array.of(2), still.slice(i, end)));
            return;
          }
          i = end;
        }
        throw Error('无法读取 WebP 帧');
      },
      finish() {
        return new Blob([chunk('RIFF', ascii('WEBP'), ...chunks)], { type: 'image/webp' });
      }
    };
  }

  function gif(width, height) {
    const encoder = gifenc.GIFEncoder();
    return {
      add(canvas, delay) {
        const rgba = canvas.getContext('2d').getImageData(0, 0, width, height).data;
        const palette = gifenc.quantize(rgba, 256, { format: 'rgb565' });
        const pixels = gifenc.applyPalette(rgba, palette, 'rgb565');
        encoder.writeFrame(pixels, width, height, { palette, delay, repeat: 0 });
      },
      finish() {
        encoder.finish();
        return new Blob([encoder.bytesView()], { type: 'image/gif' });
      }
    };
  }

  // ZIP STORE avoids recompressing already compressed animations.
  const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
    for (let i = 0; i < 8; i++) value = (value >>> 1) ^ ((value & 1) ? 0xedb88320 : 0);
    return value;
  });
  async function zip(items) {
    const files = [], directory = [];
    let offset = 0;
    const now = new Date();
    const time = now.getHours() << 11 | now.getMinutes() << 5 | now.getSeconds() >> 1;
    const date = (now.getFullYear() - 1980) << 9 | (now.getMonth() + 1) << 5 | now.getDate();
    for (const { name, blob } of items) {
      const filename = ascii(name);
      let crc = -1;
      for (let i = 0; i < blob.size; i += 1048576) {
        const bytes = new Uint8Array(await blob.slice(i, i + 1048576).arrayBuffer());
        for (const b of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ b) & 255];
      }
      const fields = [le(20, 2), le(2048, 2), le(0, 2), le(time, 2), le(date, 2),
        le(~crc), le(blob.size), le(blob.size), le(filename.length, 2), le(0, 2)];
      const entry = new Blob([le(0x04034b50), ...fields, filename, blob]);
      files.push(entry);
      directory.push(new Blob([le(0x02014b50), le(20, 2), ...fields, new Uint8Array(10), le(offset), filename]));
      offset += entry.size;
    }
    const index = new Blob(directory);
    if (offset + index.size >= 0xffffffff || items.length >= 65535) throw Error('文件过多或超过 4 GB，请分批下载');
    const count = le(items.length, 2);
    return new Blob([...files, index, le(0x06054b50), le(0), count, count, le(index.size), le(offset), le(0, 2)],
      { type: 'application/zip' });
  }
  return { webp, gif, zip };
})();
