(() => {
  const root = new URL("../../",document.currentScript.src);
  const key = "toolbox.language";
  const languages = ["zh-CN","zh-TW","en"];
  const initial = /^en/i.test(navigator.language) ? "en" : /^zh-(TW|HK|MO|Hant)/i.test(navigator.language) ? "zh-TW" : "zh-CN";
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  const requested = new URL(location.href).searchParams.get("lang") || saved;
  const lang = window.toolLocale = languages.includes(requested) ? requested : initial;
  const choose = values=>values[languages.indexOf(lang)];
  const asset = path=>new URL(path,root).href;

  class ToolboxBar extends HTMLElement {
    connectedCallback() {
      const backAI = document.body.dataset.app==="ai-radar";
      const parent = backAI ? choose(["AI 工具","AI 工具","AI tools"]) : choose(["在线工具","線上工具","Online tools"]);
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
        <a class="back" href="${asset(backAI?"ai.html":"tools.html")}"><img src="${asset("icons/caret-right.svg")}" alt="">${parent}</a>
        <div class="lang"><img src="${asset("icons/globe.svg")}" width="18" alt=""><select aria-label="${choose(["语言","語言","Language"])}">
          <option value="zh-CN">简体中文</option><option value="zh-TW">繁體中文</option><option value="en">English</option>
        </select></div></nav></div>`;
      if (document.body.dataset.app!=="index") {
        const band = document.createElement("div");
        band.className = "band";
        band.innerHTML = '<div class="heading"><span class="mark"><img alt=""></span><h1></h1></div>';
        band.querySelector("img").src = asset("icons/"+this.dataset.icon+".svg");
        band.querySelector("h1").textContent = title;
        shadow.append(band);
      }
      const select = shadow.querySelector("select");
      select.value = lang;
      select.onchange = ()=>{
        const url = new URL(location.href);
        try { localStorage.setItem(key,select.value); url.searchParams.delete("lang"); }
        catch { url.searchParams.set("lang",select.value); }
        location.replace(url);
      };
    }
  }
  customElements.define("toolbox-bar",ToolboxBar);
  document.addEventListener("DOMContentLoaded",()=>{
    document.documentElement.lang = lang;
    if (lang!=="zh-TW") return;
    const script = document.createElement("script");
    script.src = asset("assets/vendor/opencc-js/dist/umd/cn2t.js");
    script.onload=()=>{
      const convert = OpenCC.Converter({from:"cn",to:"tw"});
      // Convert interface labels only. Never modify editor or result contents.
      for(const el of document.querySelectorAll("button,label,h2,h3,h4,p,legend,summary,option,th,a")) {
        if (el.closest("pre,code,textarea,[contenteditable],output")) continue;
        for(const child of el.childNodes) {
          if(child.nodeType===3) child.nodeValue=convert(child.nodeValue);
        }
      }
    };
    document.head.append(script);
  });
})();
