const $ = selector => document.querySelector(selector);
const esc = value => String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const scriptBase = document.currentScript.src;
const local = path => new URL(path, scriptBase).href;
const icon = name => '<img src="' + local("icons/"+name+".svg") + '" alt="">';
const groups = { tools, software: [...releases, ...software], github, ai, lab, data: resources, articles };
const directory = Object.entries(groups).flatMap(([key, items]) =>
  items.map(item => ({...item, key, href: item.href || "#" + key + "/" + item.id})));
const categoryIcons = ["squares-four", "stack", "github-logo-fill", "sparkle", "flask", "archive", "book-open-text"];
const searchIndex = [...directory, ...Object.keys(groups).map((key,i) => ({
  key, title: categories[key], desc: "查看分类", href: "#" + key, icon: categoryIcons[i], tone: "steel"
}))];
const dialog = $("dialog"), query = $("#query"), results = $("#results");
let page, focusBeforePanel, dispose;
const link = url => 'href="' + esc(url.startsWith("#") ? url : local(url)) + '"' + (/^https?:/.test(url) ? ' target="_blank" rel="noopener noreferrer"' : "");
function badge(item) {
  if (item.logo) return '<span class="softwareIcon"><img src="'+local("logos/"+item.logo+".svg")+'" alt=""></span>';
  if (item.art) return '<img class="releaseIcon" src="' + local(item.art) + '" alt="">';
  return '<span class="appIcon '+ (item.tone || "steel") +'">' + icon(item.icon || "github-logo-fill") + '</span>';
}
$("#dock").innerHTML = categoryLinks.map(item =>
  '<a '+link(item.href)+'>'+badge(item)+'<span>'+esc(item.title)+'</span></a>'
).join("");
function heading(title, more, key) {
  return '<div class="heading"><h2>'+title+'</h2>'+(more ? '<a href="#'+key+'">'+more+icon("caret-right")+'</a>' : '')+'</div>';
}
function rows(items, key, className="") {
  return '<div class="rows '+className+'">' + items.map(t =>
    '<a class="entry" '+link(t.href || "#"+key+"/"+t.id)+'>'+badge(t)+
    '<span class="label"><strong>'+esc(t.title)+'</strong><small>'+esc(t.desc)+'</small></span>'+
    (key === "software" ? '<span class="get">获取</span>' : className==="quickGrid" ? "" : icon(t.href?.startsWith("https:") ? "arrow-up-right":"caret-right"))+'</a>'
  ).join("")+'</div>';
}
function articleRows() {
  return '<div class="articleRows">'+articles.map(a =>
    '<a href="#articles/'+a.id+'"><span><small>'+esc(a.desc)+'</small><strong>'+esc(a.title)+'</strong></span>'+icon("caret-right")+'</a>'
  ).join("")+'</div>';
}
function banners(items, layout) {
  return '<div class="features '+layout+'">'+items.map(f =>
    '<a class="feature" '+link(f.href)+'><img src="'+local("assets/"+f.cover+".webp")+'" alt=""><span>'+
    (f.label ? '<span class="eyebrow">'+esc(f.label)+'</span>' : "")+'<strong>'+esc(f.title)+
    '</strong><small>'+esc(f.subtitle)+'</small></span><span class="action">'+esc(f.action)+
    icon(f.href.startsWith("https:") ? "arrow-up-right" : "caret-right")+'</span></a>'
  ).join("")+'</div>';
}
function home() {
  const fixedTools = shortcuts.map(id=>tools.find(t=>t.id===id)).filter(Boolean)
    .map(item=>({...item,desc:tr(shortDescriptions[item.id] || item.desc)}));
  return '<section id="quick">'+heading("常用工具","全部工具","tools")+rows(fixedTools,"tools","quickGrid")+'</section>'+
    '<section>'+heading("精选推荐")+banners(features,"spotlight")+'</section>'+
    '<section>'+heading("软件推荐","全部软件","software")+rows(software.slice(0,6),"software")+'</section>'+
    '<section>'+heading("探索更多")+banners(explore,"explore")+'</section>'+
    '<div class="columns"><section>'+heading("文章与分享","全部文章","articles")+articleRows()+'</section>'+
    '<section>'+heading("资料与名单","全部资料","data")+rows(resources.slice(0,3),"data","one")+'</section></div>';
}
function softwarePage() {
  return '<section>'+heading("软件发布")+releases.map(s =>
    '<div class="release">'+badge(s)+'<div><h3>'+esc(s.title)+' <small>v'+esc(s.version)+'</small></h3><p>'+esc(s.desc)+'</p></div>'+
    '<div class="actions"><a class="primary" '+link(s.href)+'>打开</a><a class="secondary" href="'+esc(local(s.download))+'" download>下载'+icon("download-simple")+'</a></div></div>'
  ).join("")+'</section><section>'+heading("软件推荐")+rows(software,"software")+'</section>';
}
function section(key) {
  if (key === "home") return home();
  if (key === "software") return softwarePage();
  const filters = key === "ai" ? '<div class="filter">'+["全部", ...new Set(ai.map(item=>item.group))].map((label,i) =>
    '<button aria-pressed="'+(i===0)+'">'+label+'</button>').join("")+'</div>' : "";
  return '<section>'+heading(categories[key])+filters+(key==="articles" ? articleRows() : rows(groups[key],key))+'</section>';
}
function openPanel(item) {
  if (!dialog.open) focusBeforePanel = document.activeElement;
  dispose?.();
  $("#panelTitle").textContent = item.title;
  const panel = $("#panel");
  panel.replaceChildren();
  dialog.classList.toggle("reading", !!item.body);
  if (item.body) {
    panel.innerHTML = '<article>'+item.body.map(p=>'<p>'+esc(p)+'</p>').join("")+
      (item.more ? '<a class="secondary" '+link(item.more)+'>'+esc(item.action)+'</a>' : "")+'</article>';
  } else if (item.id === "brands") {
    panel.innerHTML = brands.length ? brands.map(b => '<article><h3>'+esc(b.name)+'</h3><p>'+esc(b.reason)+
      '</p><a class="secondary" '+link(b.source)+'>'+tr("查看来源")+' · '+esc(b.date)+'</a></article>').join("") :
      '<p class="empty">'+tr("暂时没有公开记录。")+'</p>';
  } else {
    dispose = renderTool(item.id, panel);
  }
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector("textarea, input:not([type=color]), #panel button")?.focus({preventScroll:true});
}
function navigate() {
  let [key,id] = location.hash.slice(1).split("/");
  if (!Object.hasOwn(groups,key)) key = "home";
  toggleMenu(false);
  resetSearch();
  const item = id && directory.find(o=>o.key===key && o.id===id && !o.href.startsWith("http"));
  // Opening a tool from search or the fixed grid preserves the underlying page.
  if (page !== key && (!item || !page)) {
    page = key;
    document.body.classList.toggle("inner", key !== "home");
    $("#content").innerHTML = section(key);
    bindLabels($("#content"));
    for (const el of document.querySelectorAll("header a:not(.brand)")) {
      if (el.hash === "#"+key) el.setAttribute("aria-current","page");
      else el.removeAttribute("aria-current");
    }
    window.scrollTo(0,0);
  }
  document.title = (item?.title || categories[page] || tr("工具与资源")) + " · Toolbox";
  if (location.hash === "#quick") $("#quick").scrollIntoView({block:"start"});
  if (location.hash === "#home" && !dialog.open) window.scrollTo(0,0);
  if (item) openPanel(item);
  else if (dialog.open) {
    dialog.close();
    dispose?.();
    dispose = null;
    focusBeforePanel?.focus({preventScroll:true});
  }
}
function closePanel() {
  if (history.state?.panel) return history.back();
  history.replaceState(null,"","#"+page);
  navigate();
}
$("#close").onclick = closePanel;
dialog.oncancel = event => { event.preventDefault(); closePanel(); };
dialog.onclick = event => {
  if (event.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closePanel();
};
function toggleMenu(open) {
  $("#menu").setAttribute("aria-expanded",open);
  $("#navigation").classList.toggle("open",open);
}
$("#menu").onclick = () => toggleMenu($("#menu").getAttribute("aria-expanded") !== "true");
$("#top").onclick = () => window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"});
$("#content").onclick = e => {
  const button = e.target.closest(".filter button");
  if (!button) return;
  const category = button.textContent;
  for (const b of document.querySelectorAll(".filter button")) b.setAttribute("aria-pressed", b===button);
  $("#content .rows").outerHTML = rows(ai.filter(t=>category===tr("全部") || t.group===category),"ai");
};

// Combobox keeps input focus while the highlighted result changes.
let selected = -1;
if (/Mac|iPhone|iPad/.test(navigator.platform)) $("kbd").textContent = "⌘ K";
function hideResults() {
  results.hidden = true;
  query.setAttribute("aria-expanded","false");
  query.removeAttribute("aria-activedescendant");
}
function resetSearch() {
  hideResults();
  query.value = "";
  $("#clear").hidden = true;
  $("kbd").hidden = false;
}
function highlight(i) {
  const options = [...results.querySelectorAll("a")];
  if (!options.length) return;
  selected = (i+options.length)%options.length;
  options.forEach((a,j)=>a.setAttribute("aria-selected",j===selected));
  query.setAttribute("aria-activedescendant",options[selected].id);
  options[selected].scrollIntoView({block:"nearest"});
}
function search() {
  const text = query.value.trim().toLowerCase();
  $("#clear").hidden = !query.value;
  $("kbd").hidden = !!query.value;
  if (!text) return hideResults();
  const terms = text.split(/\s+/);
  const hits = searchIndex.filter(o=>{
    const index = [o.title,o.desc,o.tags,o.group,categories[o.key],o.key].join(" ").toLowerCase();
    return terms.every(term=>index.includes(term));
  }).sort((a,b)=>Number(b.title.toLowerCase().includes(text))-Number(a.title.toLowerCase().includes(text)));
  results.innerHTML = hits.map((o,i)=>'<a role="option" id="result'+i+'" '+link(o.href)+'>'+badge(o)+
    '<strong>'+esc(o.title)+'</strong><small>'+(o.desc==="查看分类" ? tr("分类") : categories[o.key])+'</small></a>').join("") ||
    '<p class="empty">'+tr("没有找到匹配的内容，试试其他关键词。")+'</p>';
  results.hidden = false;
  query.setAttribute("aria-expanded","true");
  selected = -1;
  query.removeAttribute("aria-activedescendant");
  if (hits.length) highlight(0);
}
query.oninput = query.onfocus = search;
query.onkeydown = e => {
  if (e.isComposing || results.hidden) return;
  if (["ArrowDown","ArrowUp"].includes(e.key)) {
    e.preventDefault();
    highlight(selected+(e.key==="ArrowDown" ? 1 : -1));
  } else if (e.key==="Enter" && selected>=0) {
    e.preventDefault();
    results.querySelector('[aria-selected="true"]')?.click();
  }
};
$("#clear").onclick = () => { resetSearch(); query.focus(); };
document.addEventListener("click",e=>{
  if (!e.target.closest("#menu")) toggleMenu(false);
  const anchor = e.target.closest("a");
  if (anchor?.getAttribute("href")?.startsWith("#") && anchor.hash.includes("/") &&
      !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
    e.preventDefault();
    if (dialog.open) history.replaceState(history.state,"",anchor.hash);
    else history.pushState({panel:true},"",anchor.hash);
    navigate();
    return;
  }
  if (e.target.closest("#results a")) resetSearch();
  if (!e.target.closest(".searchArea")) hideResults();
  if (anchor?.hash && anchor.hash === location.hash && anchor.hash !== "#quick") window.scrollTo(0,0);
});
document.addEventListener("focusin",e=>{
  if (!e.target.closest(".searchArea")) hideResults();
});
document.addEventListener("keydown",e=>{
  if (dialog.open) return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase()==="k") {
    e.preventDefault();
    toggleMenu(false);
    window.scrollTo(0,0);
    query.focus();
    query.select();
  }
  if (e.key==="Escape") { resetSearch(); query.blur(); toggleMenu(false); }
});
window.addEventListener("hashchange",navigate);
navigate();
