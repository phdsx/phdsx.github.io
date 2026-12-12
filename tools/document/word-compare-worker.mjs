import '../../assets/apps/locales.js?v=20261212c';
import { compareDocuments } from './word-compare-core.mjs?v=20261212c';

self.onmessage = event => {
  try {
    const [left, right] = event.data;
    const result = compareDocuments(left, right, progress => self.postMessage({ progress }));
    self.postMessage({ result });
  } catch (error) {
    self.postMessage({ error: String(error.message || error) });
  }
};
