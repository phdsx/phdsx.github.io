import '../../assets/apps/locales.js?v=20261212c';
import { parseMetadata } from '../../assets/vendor/exiftool-wasm-1.0.4/index.js';
import { metadataArgs, summarizeMetadata } from './shutter-count-core.mjs?v=20261212c';

// The bundled reader's relative WASM URL is resolved against its own directory,
// rather than against the worker/page. No photo bytes are sent over the network.
const wasmURL = new URL('../../assets/vendor/exiftool-wasm-1.0.4/zeroperl-mqcadjqm.wasm', import.meta.url);
self.onmessage = async ({ data: file }) => {
  try {
    self.postMessage({ stage: 'loading' });
    const result = await parseMetadata(file, {
      args: metadataArgs,
      fetch: async () => {
        const response = await fetch(wasmURL);
        if (!response.ok) throw new Error(toolText('解析器下载失败，请检查网络后重试。'));
        const bytes = await response.arrayBuffer();
        self.postMessage({ stage: 'reading' });
        return new Response(bytes);
      },
      transform: JSON.parse
    });
    if (!result.success) {
      // Keep ExifTool's diagnostics: a generic failure hides the actual cause.
      const detail = String(result.error || '').trim().slice(0, 400);
      throw new Error(toolText('照片解析失败。') + (detail ? toolText`解析器提示：${detail}` : toolText('请确认文件完整，并使用相机原片。')));
    }
    const tags = result.data?.[0];
    if (tags?.['ExifTool:Error']) throw new Error(toolText('文件损坏或格式无法识别，请重新从存储卡复制原片。'));
    self.postMessage({ result: summarizeMetadata(tags) });
  } catch (error) {
    self.postMessage({ error: error.message || toolText('读取失败，请换一张原始照片重试。') });
  }
};
