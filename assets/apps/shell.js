(() => {
  const root = new URL("../../",document.currentScript.src);
  const key = "toolbox.language";
  const languages = ["zh-CN","zh-TW","en"];
  const initial = /^en/i.test(navigator.language) ? "en" : /^zh-(TW|HK|MO|Hant)/i.test(navigator.language) ? "zh-TW" : "zh-CN";
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  const requested = new URL(location.href).searchParams.get("lang") || saved;
  const lang = window.toolLocale = languages.includes(requested) ? requested : initial;
  document.documentElement.lang = lang;
  const choose = values=>values[languages.indexOf(lang)];
  const asset = path=>new URL(path,root).href;
  function forwardLanguage(link) {
    const url = new URL(link.href, location.href);
    if (url.origin !== root.origin || !url.href.startsWith(root.href) || !url.pathname.endsWith(".html") || link.hasAttribute("download")) return;
    url.searchParams.set("lang",lang);
    link.href = url.href;
  }
  const explicitLanguage = new URL(location.href).searchParams.has("lang");
  if (explicitLanguage) document.addEventListener("DOMContentLoaded",()=>{
    document.querySelectorAll("a[href]:not([href^='#'])").forEach(forwardLanguage);
  });

  class ToolboxBar extends HTMLElement {
    connectedCallback() {
      const parents = {
        articles: ["文章","文章","Articles"],
        lab: ["实验室","實驗室","Lab"],
        games: ["游戏厅","遊戲廳","Game Room"],
        tours: ["3D 云游","3D 雲遊","3D tours"],
        ai: ["AI 工具","AI 工具","AI tools"],
        tools: ["在线工具","線上工具","Online tools"]
      };
      const section = this.dataset.parent || (document.body.dataset.app==="ai-radar" ? "ai" : "tools");
      const parent = choose(parents[section]);
      const title = choose([this.dataset.cn,this.dataset.tw,this.dataset.en]) || document.title.split(" · ")[0];
      document.title = title+" · Toolbox";
      const shadow = this.attachShadow({mode:"open"});
      shadow.innerHTML = `<style>
        :host{display:block;width:100%;flex:none;position:relative;font:15px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,"PingFang SC","Microsoft YaHei",sans-serif;color:#191a20;text-align:left}
        .bar{background:#fffe;border-bottom:1px solid #1725400a}
        nav,.heading{display:flex;align-items:center;width:min(1180px,90%);margin:auto}
        nav{height:65px;gap:24px}
        a,button{display:flex;align-items:center;gap:7px;text-decoration:none;color:inherit;white-space:nowrap}
        a:first-child{font:bold 24px Arial;letter-spacing:-1px}
        a:first-child img{width:32px}
        a.back{color:#066bde;font-weight:500}
        a.back img{width:14px;transform:rotate(180deg)}
        .lang{margin-left:auto;display:flex;align-items:center;gap:5px}
        select,button{font:inherit;font-size:14px;color:inherit;border:none;background:transparent;cursor:pointer;padding:6px 0}
        button{color:#066bde}
        .band{position:relative;isolation:isolate}
        .band::before{content:"";position:absolute;inset:0;z-index:-1;background:url("${asset("assets/wave.webp")}") center/cover;opacity:.53;mask-image:linear-gradient(#000 20%,transparent)}
        .heading{padding:35px 0 23px;gap:16px}
        h1{margin:0;font-size:clamp(26px,3vw,36px);font-weight:650;letter-spacing:-.03em;line-height:1.24}
        .mark{display:grid;place-items:center;width:52px;aspect-ratio:1;flex:none;border-radius:24%;background:linear-gradient(160deg,var(--start),var(--end));box-shadow:0 5px 12px #14396615,inset 0 1px 2px #ffffff5e}
        .mark img{width:62%;filter:brightness(0) invert(1)}
        @media(max-width:600px){nav{height:58px;gap:14px}a:first-child{font-size:19px;gap:4px}a:first-child img{width:25px}.lang img{display:none}a.back,select,button{font-size:13px}.heading{gap:12px;padding:24px 0 17px}.mark{width:42px}h1{font-size:24px}}
        @media(max-width:395px){a:first-child{font-size:0;gap:0}}
      </style><div class="bar"><nav>
        <a href="${asset("index.html")}" aria-label="Toolbox"><img src="${asset("icons/stack-fill.svg")}" alt="">Toolbox</a>
        <a class="back" href="${asset(section+".html")}"><img src="${asset("icons/caret-right.svg")}" alt="">${parent}</a>
        <slot></slot>
        <div class="lang"><img src="${asset("icons/globe.svg")}" width="18" alt=""><select aria-label="${choose(["语言","語言","Language"])}">
          <option value="zh-CN">简体中文</option><option value="zh-TW">繁體中文</option><option value="en">English</option>
        </select></div></nav></div>`;
      if (document.body.dataset.app!=="index" && !this.hasAttribute("compact")) {
        const band = document.createElement("div");
        band.className = "band";
        band.innerHTML = '<div class="heading"><span class="mark"><img alt=""></span><h1></h1></div>';
        band.querySelector("img").src = asset("icons/"+this.dataset.icon+".svg");
        band.querySelector("h1").textContent = title;
        shadow.append(band);
      }
      if (explicitLanguage) shadow.querySelectorAll("a[href]").forEach(forwardLanguage);
      const select = shadow.querySelector("select");
      select.value = lang;
      select.onchange = ()=>{
        const url = new URL(location.href);
        try { localStorage.setItem(key,select.value); url.searchParams.delete("lang"); }
        catch { url.searchParams.set("lang",select.value); }
        if (url.href === location.href) location.reload();
        else location.replace(url);
      };
    }
  }
  customElements.define("toolbox-bar",ToolboxBar);
  // Keep open tabs and back/forward cache in sync without discarding work.
  let edited = false;
  for (const type of ["input","change","drop","paste","click"]) {
    document.addEventListener(type, event => {
      if (event.target.closest?.("input,textarea,select,button,[contenteditable],main,.app")) edited = true;
    }, true);
  }
  function syncLanguage() {
    let selected;
    try { selected = localStorage.getItem(key); } catch { return; }
    if (!languages.includes(selected) || selected === lang) {
      document.getElementById("apply-language")?.remove();
      return;
    }
    const apply = () => {
      const url = new URL(location.href);
      url.searchParams.delete("lang");
      if (url.href === location.href) location.reload();
      else location.replace(url);
    };
    const hasInput = [...document.querySelectorAll("textarea,input")].some(field =>
      field.type === "file" ? field.files.length : field.value !== field.defaultValue
        && !["checkbox","radio","range","color","hidden"].includes(field.type));
    if (!edited && !hasInput) return apply();
    let notice = document.getElementById("apply-language");
    if (!notice) {
      notice = document.createElement("button");
      notice.id = "apply-language";
      notice.style.cssText = "position:fixed;inset:auto 16px 18px auto;max-width:90vw;z-index:10000;padding:12px 18px;border:0;border-radius:15px;background:#066bde;color:white;box-shadow:0 4px 20px #132a5233;font:14px/1.4 system-ui;cursor:pointer";
      notice.onclick = apply;
      document.body.append(notice);
    }
    notice.textContent = ["重新加载并切换为简体中文","重新載入並切換為繁體中文","Reload in English"][languages.indexOf(selected)];
  }
  window.addEventListener("storage", e => { if (e.key === key) syncLanguage(); });
  window.addEventListener("pageshow", e => { if (e.persisted) syncLanguage(); });

})();
