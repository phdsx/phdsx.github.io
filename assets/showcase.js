(() => {
  const lang = window.toolLocale;
  const t = (cn,tw,en) => lang === "en" ? en : lang === "zh-TW" ? tw : cn;
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  if (lang !== "zh-CN") {
    for (const el of all("main [data-en], .scene-name, .expand [data-en]")) {
      el.textContent = lang === "en" ? el.dataset.en : el.dataset.tw;
    }
  }
  const scene = $(".viewport iframe");
  if (scene) {
    const toggle = $(".expand");
    const refresh = () => {
      toggle.textContent = document.fullscreenElement
        ? t("退出全屏","退出全螢幕","Exit full screen") : t("全屏","全螢幕","Full screen");
    };
    scene.title = $(".scene-name").textContent;
    if (document.fullscreenEnabled) {
      toggle.addEventListener("click", async event => {
        event.preventDefault();
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else await document.documentElement.requestFullscreen();
          scene.focus();
        } catch { location.assign(scene.src); }
      });
      document.addEventListener("fullscreenchange",refresh);
    } else {
      toggle.textContent = t("单独打开","單獨開啟","Open");
    }
    return;
  }

  const group = $(".filters");
  const param = group.dataset.key;
  const buttons = all(".filters button");
  const cards = all("[data-group]");
  const demo = param === "model";
  function filter() {
    const value = new URL(location.href).searchParams.get(param);
    const selected = buttons.some(b=>b.dataset.value===value) ? value : "all";
    buttons.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.value===selected)));
    let count=0;
    for (const card of cards) {
      card.hidden = selected!=="all" && card.dataset.group!==selected;
      if (!card.hidden) count++;
    }
    $(".total").textContent = count + (demo
      ? t(" 份动画"," 份動畫", count===1 ? " animation" : " animations")
      : t(" 个场景"," 個場景", count===1 ? " scene" : " scenes"));
  }
  for (const button of buttons) {
    button.onclick = () => {
      const url = new URL(location.href);
      const value = button.dataset.value;
      if (value==="all") url.searchParams.delete(param);
      else url.searchParams.set(param,value);
      url.hash = "";
      if (location.href!==url.href) history.replaceState(null,"",url);
      filter();
    };
  }
  filter();
  window.addEventListener("pageshow",filter);
  if (!demo) return;

  const copy = $(".copy");
  let timer;
  copy.onclick = async () => {
    clearTimeout(timer);
    const prompt = $("#prompt");
    try {
      await navigator.clipboard.writeText(prompt.textContent);
      copy.textContent = t("已复制","已複製","Copied");
    } catch {
      const selection = getSelection();
      selection.selectAllChildren(prompt);
      copy.textContent = t("请手动复制","請手動複製","Select and copy");
    }
    timer = setTimeout(()=>copy.textContent=t("复制原文","複製原文","Copy original"),2200);
  };

  // Stop offscreen animations so a single article never runs all 15 continuously.
  const observer = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      const frame = entry.target;
      if (entry.isIntersecting) frame.src = frame.dataset.src;
      else if (frame.hasAttribute("src")) frame.removeAttribute("src");
    }
  },{rootMargin:"130px 0px"});
  all(".preview iframe").forEach(frame=>observer.observe(frame));
})();
