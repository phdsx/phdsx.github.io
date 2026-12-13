'use strict';

const $ = selector => document.querySelector(selector);
const form = $('form');
const webpHelp = $('#quality').textContent;
form.onchange = () => {
  $('#quality').textContent = form.elements.format.value === 'gif'
    ? 'GIF 每帧最多 256 色，渐变可能出现色带。追求原画质请选择 WebP。'
    : webpHelp;
};
let items = [], busy = false, controller;
const sizeText = bytes => bytes < 1048576 ? Math.ceil(bytes / 1024) + ' KB' : (bytes / 1048576).toFixed(1) + ' MB';
const completed = () => items.filter(item => item.blob);

function refresh() {
  const ready = completed().length;
  $('#count').textContent = items.length;
  $('#convert').disabled = busy || !items.length;
  $('#convert').hidden = !!controller;
  $('#stop').hidden = !controller;
  $('#clear').disabled = busy || !items.length;
  $('#zip').disabled = busy || !ready;
  $('#zip').textContent = '打包下载 ZIP' + (ready ? '（' + ready + '）' : '');
  $('#drop').disabled = $('fieldset').disabled = busy;
  for (const item of items) item.remove.disabled = busy;
  $('#status').textContent = items.length ? '已完成 ' + ready + ' / ' + items.length : '添加视频后，可在这里预览和下载动图。';
}

function release(item) {
  if (item.url) URL.revokeObjectURL(item.url);
  item.blob = item.url = null;
  item.save.hidden = item.img.hidden = true;
  item.preview.removeAttribute('href');
  item.img.removeAttribute('src');
}

function enqueue(files) {
  if (busy) return;
  for (const file of files) {
    const row = $('template').content.firstElementChild.cloneNode(true);
    const find = selector => row.querySelector(selector);
    const item = { file, row, message: find('small'), progress: find('progress'), remove: find('button'),
      save: find('.save'), preview: find('.preview'), img: find('img') };
    find('strong').textContent = find('strong').title = file.name;
    item.message.textContent = sizeText(file.size) + ' · 等待转换';
    item.remove.onclick = () => {
      release(item);
      items.splice(items.indexOf(item), 1);
      row.remove();
      refresh();
    };
    items.push(item);
    $('#queue').append(row);
  }
  refresh();
}

$('#drop').onclick = () => $('#files').click();
$('#files').onchange = event => {
  enqueue(event.target.files);
  event.target.value = '';
};
$('#drop').ondragover = event => {
  event.preventDefault();
  $('#drop').classList.add('over');
};
$('#drop').ondragleave = () => $('#drop').classList.remove('over');
$('#drop').ondrop = event => {
  event.preventDefault();
  $('#drop').classList.remove('over');
  enqueue(event.dataTransfer.files);
};
$('#clear').onclick = () => {
  items.forEach(release);
  items = [];
  $('#queue').replaceChildren();
  refresh();
};

function waitForVideo(video, event, signal) {
  return new Promise((resolve, reject) => {
    const listeners = new AbortController();
    const finish = error => {
      listeners.abort();
      clearTimeout(timer);
      if (error) reject(error);
      else resolve();
    };
    const timer = setTimeout(() => finish(Error('视频读取超时')), 20000);
    const config = { signal: listeners.signal };
    video.addEventListener(event, () => finish(), config);
    video.addEventListener('error', () => finish(Error('无法解码，请检查视频格式或文件是否损坏')), config);
    signal.addEventListener('abort', () => finish(signal.reason), config);
  });
}

function surface(width, height, settings) {
  const scale = settings.size ? Math.min(1, settings.size / Math.max(width, height)) : 1;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: settings.format === 'gif' });
  ctx.imageSmoothingQuality = 'high';
  const encoder = animationFormats[settings.format](canvas.width, canvas.height);
  const unit = settings.format === 'gif' ? 10 : 1;
  let elapsed = 0, frames = 0;
  return {
    canvas, ctx,
    async add(end) {
      const delay = Math.max(unit, Math.round(end * 1000 / unit) * unit - elapsed);
      await encoder.add(canvas, delay);
      elapsed += delay;
      frames++;
    },
    finish() {
      return { blob: encoder.finish(), info: canvas.width + ' × ' + canvas.height + ' · ' + frames + ' 帧' };
    }
  };
}

// Use presentation timestamps instead of seeking at an estimated average frame rate.
async function originalFrames(item, settings, signal) {
  const { Input, BlobSource, ALL_FORMATS, VideoSampleSink } = Mediabunny;
  const input = new Input({ source: new BlobSource(item.file), formats: ALL_FORMATS });
  try {
    const track = await input.getPrimaryVideoTrack().catch(() => null);
    if (!track) throw Error('无法读取视频轨道，请检查文件格式');
    if (!await track.canDecode()) throw Error('浏览器无法逐帧解码此视频，请手动选择帧率');
    const start = await track.getFirstTimestamp() + Number(settings.start);
    const end = Math.min(await track.computeDuration(), start + (Number(settings.duration) || Infinity));
    if (!(end > start)) throw Error('起点超出视频时长');
    if (!Number(settings.start) && !settings.duration && (await track.computePacketStats(601)).packetCount > 600) {
      throw Error('超过 600 帧，请截取较短片段或手动降低帧率');
    }
    const sink = new VideoSampleSink(track);
    let output, count = 0;
    for await (const sample of sink.samples(start, end)) {
      try {
        signal.throwIfAborted();
        if (++count > 600) throw Error('超过 600 帧，请缩短时长或手动降低帧率');
        if (!output) output = surface(sample.displayWidth, sample.displayHeight, settings);
        else await output.add(sample.timestamp - start);
        signal.throwIfAborted();
        sample.draw(output.ctx, 0, 0, output.canvas.width, output.canvas.height);
        item.progress.value = Math.max(0, (sample.timestamp - start) / (end - start));
        item.message.textContent = '逐帧转换中 · 第 ' + count + ' 帧';
      } finally {
        sample.close();
      }
    }
    if (!output) throw Error('所选时间段内没有视频帧');
    await output.add(end - start);
    signal.throwIfAborted();
    return output.finish();
  } finally {
    input.dispose();
  }
}

async function convert(item, settings, signal) {
  if (!settings.fps) return originalFrames(item, settings, signal);
  const video = document.createElement('video');
  video.muted = video.playsInline = true;
  video.preload = 'auto';
  const url = URL.createObjectURL(item.file);
  try {
    const loaded = waitForVideo(video, 'loadeddata', signal);
    video.src = url;
    await loaded;
    const start = Number(settings.start), fps = Number(settings.fps);
    const duration = Math.min(video.duration - start, Number(settings.duration) || Infinity);
    const frames = Math.ceil(duration * fps - 1e-8);
    if (!video.videoWidth || !Number.isFinite(frames)) throw Error('无法读取视频尺寸或时长');
    if (frames < 1) throw Error('起点超出视频时长');
    if (frames > 600) throw Error('超过 600 帧，请将时长设为 ' + 600 / fps + ' 秒以内或降低帧率');
    const output = surface(video.videoWidth, video.videoHeight, settings);
    const { canvas, ctx } = output;
    for (let i = 0; i < frames; i++) {
      signal.throwIfAborted();
      const time = start + i / fps;
      if (time !== video.currentTime) {
        const sought = waitForVideo(video, 'seeked', signal);
        video.currentTime = time;
        await sought;
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      await output.add(Math.min((i + 1) / fps, duration));
      item.progress.value = (i + 1) / frames;
      item.message.textContent = '转换中 · ' + (i + 1) + ' / ' + frames + ' 帧';
    }
    signal.throwIfAborted();
    return output.finish();
  } finally {
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(url);
  }
}

$('#stop').onclick = () => controller?.abort();
form.onsubmit = async event => {
  event.preventDefault();
  if (busy) return;
  const settings = Object.fromEntries(new FormData(form));
  const key = JSON.stringify(settings);
  const names = new Set();
  busy = true;
  controller = new AbortController();
  for (const item of items) {
    if (item.key !== key && item.blob) {
      release(item);
      item.message.textContent = '等待转换';
    }
    if (item.blob) names.add(item.name.toLowerCase());
  }
  refresh();
  try {
    for (const item of items) {
      if (item.blob) continue;
      item.progress.hidden = false;
      item.progress.value = 0;
      item.message.className = '';
      item.message.textContent = '正在读取视频…';
      try {
        const { blob, info } = await convert(item, settings, controller.signal);
        const base = item.file.name.replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|]/g, '_') || 'video';
        let name = base + '.' + settings.format;
        for (let n = 2; names.has(name.toLowerCase()); n++) name = base + ' (' + n + ').' + settings.format;
        names.add(name.toLowerCase());
        item.name = item.save.download = name;
        item.key = key;
        item.blob = blob;
        item.url = item.preview.href = item.save.href = item.img.src = URL.createObjectURL(blob);
        item.save.hidden = item.img.hidden = false;
        item.message.textContent = info + ' · ' + settings.format.toUpperCase() + ' · ' + sizeText(blob.size);
      } catch (error) {
        if (controller.signal.aborted) {
          item.message.textContent = '已停止';
          break;
        }
        item.message.className = 'error';
        item.message.textContent = error.message;
      } finally {
        item.progress.hidden = true;
        refresh();
      }
    }
  } finally {
    controller = null;
    busy = false;
    refresh();
  }
};

$('#zip').onclick = async () => {
  busy = true;
  refresh();
  let failure;
  $('#status').textContent = '正在打包…';
  try {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(await animationFormats.zip(completed()));
    a.download = 'animations.zip';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  } catch (error) {
    failure = error.message;
  } finally {
    busy = false;
    refresh();
    if (failure) $('#status').textContent = failure;
  }
};
