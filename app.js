const $ = selector => document.querySelector(selector);
const esc = value => String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const scriptBase = document.currentScript.src;
const local = path => new URL(path, scriptBase).href;
const icon = name => '<img src="' + local("icons/"+name+".svg") + '" alt="">';
const page = document.body.dataset.page || "home";
const github = (typeof starredRepos === "undefined" ? [] : starredRepos).map(repo=>({
  ...repo, href: "https://github.com/"+repo.owner+"/"+repo.title,
  tags: [repo.owner+"/"+repo.title,repo.language,"star stars 收藏"].join(" ")
}));
const groups = { releases, tools, projects: [...projects, ...recommendedProjects], software, github, bookmarks, ai, lab, articles };
const directory = Object.entries(groups).flatMap(([key, items]) =>
  items.map(item => ({...item, key, href: item.href || "#" + key + "/" + item.id})));
const phoneDirectory = { title: tr("电话黄页"), desc: tr("常用服务电话"), href: "directory.html", icon: "list", tone: "blue" };
const searchIndex = [
  { ...phoneDirectory, key: "library", tags: "电话 黄页 directory phone" },
  ...(typeof gameList === "undefined" ? [] : gameList.map(game => ({
    title:game.title[languages.indexOf(locale)], key:"lab", icon:"gamepad", tone:"indigo",
    tags:[game.id,...game.title,...game.title.map(t=>t.replaceAll(" ","")),...game.desc].join(" "),
    href:game.url.startsWith("https:") ? "games.html?q="+encodeURIComponent(game.id) : "play.html?play="+game.id
  }))),
  ...Object.entries(pages).map(([key, item]) => ({...item, key, desc: "查看分类"})),
  ...collections.map(item => ({...item, key:"lists", href:pages.lists.href, icon:"list"})),
  ...directory.filter(item=>item.key!=="releases" || !tools.some(tool=>tool.href===item.href))
];
const libraryLinks = [
  phoneDirectory,
  {...pages.blacklist, desc: tr("按品牌查看记录、日期与来源")},
  {...pages.lists, desc: tr("按主题整理的软件和网站")}
];
const dialog = $("dialog"), query = $("#query"), results = $("#results");
let focusBeforePanel, dispose;
function link(url) {
  let destination = url.startsWith("#") ? url : local(url);
  if (/^(games|play)\.html/.test(url) && new URL(location.href).searchParams.has("lang")) {
    const scoped = new URL(destination);
    scoped.searchParams.set("lang",locale);
    destination = scoped.href;
  }
  return 'href="' + esc(destination) + '"' + (/^https?:/.test(url) && url !== pages.blacklist.href ? ' target="_blank" rel="noopener noreferrer"' : "");
}
function badge(item) {
  if (item.logo) return '<span class="softwareIcon"><img src="'+local("logos/"+item.logo+"."+(item.logoFormat || "svg"))+'" alt=""></span>';
  if (item.art) return '<img class="releaseIcon" src="' + local(item.art) + '" alt="">';
  return '<span class="appIcon '+ (item.tone || "steel") +'">' + icon(item.icon || "github-logo-fill") + '</span>';
}
$("#dock").innerHTML = categoryLinks.map(item =>
  '<a '+link(item.href)+'>'+badge(item)+'<span>'+esc(item.title)+'</span></a>'
).join("");
function heading(title, more, key) {
  return '<div class="heading"><h2>'+title+'</h2>'+(more ? '<a '+link(pages[key].href)+'>'+more+icon("caret-right")+'</a>' : '')+'</div>';
}
function rows(items, key, className="") {
  return '<div class="rows '+className+'">' + items.map(t =>
    '<a class="entry" '+link(t.href || "#"+key+"/"+t.id)+'>'+badge(t)+
    '<span class="label"><strong>'+esc(t.title)+'</strong><small>'+esc(t.desc)+'</small></span>'+
    (key === "software" ? '<span class="get">'+(t.infoOnly ? '介绍' : '获取')+'</span>' : className==="quickGrid" ? "" : icon(t.href?.startsWith("https:") ? "arrow-up-right":"caret-right"))+'</a>'
  ).join("")+'</div>';
}
function articleRows() {
  return '<div class="articleRows">'+articles.map(a =>
    '<a '+link(a.href || "#articles/"+a.id)+'><span><small>'+esc(a.desc)+'</small><strong>'+esc(a.title)+'</strong></span>'+icon("caret-right")+'</a>'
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
    '<section>'+heading("精选推荐","开源项目","projects")+banners(features,"spotlight")+rows(recommendedProjects,"projects")+'</section>'+
    '<section>'+heading("软件推荐","全部软件","software")+rows(software.slice(0,6),"software")+'</section>'+
    '<section>'+heading("探索更多")+banners(explore,"explore")+'</section>'+
    '<div class="columns"><section>'+heading("文章与分享","全部文章","articles")+articleRows()+'</section>'+
    '<section>'+heading("资料与名单","全部资料","library")+rows(libraryLinks,"library","one")+'</section></div>';
}
function overview(key) {
  const art = {
    releases: ["lens","在线使用或下载","查看发布"],
    tools: ["transfer","图片、文本与开发","查看工具"],
    projects: ["code","Toolbox · "+tr("轻图"),"浏览源码"],
    software: ["transfer","桌面与效率应用","查看软件"],
    github: ["code","已 Star 的项目","浏览项目"],
    bookmarks: ["spark","字体、图标与文档","浏览网站"]
  };
  const cards = tree[key].map(id=>{
    const [cover,subtitle,action] = art[id];
    return {...pages[id],cover,subtitle:tr(subtitle),action:tr(action)};
  });
  const preview = key==="works" ? rows(shortcuts.slice(0,6).map(id=>tools.find(t=>t.id===id)).filter(Boolean),"tools") : rows(software.slice(0,6),"software");
  const more = key==="works" ? heading("常用工具","全部工具","tools") : heading("软件推荐","全部软件","software");
  return '<section>'+banners(cards,"explore overview")+'</section><section>'+more+preview+'</section>';
}
function starBrowser() {
  const options = [...new Set(github.map(repo=>repo.language))].sort((a,b)=>a.localeCompare(b));
  return '<div class="starBar"><strong id="starCount" role="status"></strong><div class="starControls">'+
    '<select id="starLanguage" aria-label="按编程语言筛选"><option value="*">全部语言</option>'+
    options.map(lang=>'<option value="'+esc(lang)+'">'+esc(lang || tr("未标注语言"))+'</option>').join("")+
    '</select><select id="starOrder" aria-label="项目排序"><option value="recent">最近收藏</option>'+
    '<option value="popular">Star 数最多</option></select></div></div>'+
    '<div class="starGrid" id="starGrid"></div><button class="secondary" id="moreStars" aria-controls="starGrid" hidden>加载更多</button>';
}
function mountStars() {
  const language = $("#starLanguage"), order = $("#starOrder"), more = $("#moreStars"), grid = $("#starGrid");
  const colors = {Python:"#3572a5",JavaScript:"#e2ba13",TypeScript:"#3178c6",HTML:"#e34c26",CSS:"#663399",
    Kotlin:"#a97bff",Java:"#b07219",Go:"#00add8",Vue:"#41b883","C++":"#f34b7d","Jupyter Notebook":"#da5b0b"};
  const count = new Intl.NumberFormat(locale);
  const batch = 24;
  let matches, shown;
  function card(repo) {
    const color = Object.hasOwn(colors,repo.language) ? colors[repo.language] : "#9198a6";
    return '<a class="repoCard" '+link(repo.href)+'>'+
      '<span class="repoOwner">'+icon("github-logo-fill")+esc(repo.owner)+icon("arrow-up-right")+'</span>'+
      '<strong dir="auto">'+esc(repo.title)+'</strong><span class="repoDesc" dir="auto">'+esc(repo.desc||tr("暂无项目简介"))+'</span>'+
      '<span class="repoMeta"><span><i style="background:'+color+'"></i>'+esc(repo.language||tr("未标注语言"))+'</span>'+
      '<span><span aria-hidden="true">★</span> '+count.format(repo.stars)+'</span></span></a>';
  }
  function append() {
    const next = matches.slice(shown,shown+batch);
    grid.insertAdjacentHTML("beforeend",next.map(card).join(""));
    shown += next.length;
    more.hidden = shown >= matches.length;
  }
  function refresh() {
    matches = github.filter(repo=>language.value==="*" || repo.language===language.value);
    if (order.value==="popular") matches.sort((a,b)=>b.stars-a.stars);
    $("#starCount").textContent = tr("已 Star 的项目")+" · "+count.format(matches.length);
    grid.replaceChildren();
    if (!matches.length) grid.textContent = tr("暂无公开收藏");
    shown = 0;
    append();
  }
  more.onclick = ()=>{
    const first = shown;
    append();
    grid.children[first]?.focus({preventScroll:true});
  };
  language.onchange = order.onchange = refresh;
  refresh();
}
const normalizeTerm = value => value.normalize("NFKC").trim().toLowerCase();
const toolKeywords = new Map();
for (const tool of tools) {
  for (const word of tool.keywords) {
    for (const label of [word, ...(keywordLabels[word] || messages[word] || [])]) {
      toolKeywords.set(normalizeTerm(label),word);
    }
  }
}
function matchesTerms(item,terms) {
  const index = normalizeTerm([item.title,item.desc,item.tags,item.group,pages[item.key]?.title,item.key].join(" "));
  return terms.every(term=>{
    if (item.keywords && toolKeywords.has(term)) return item.keywords.includes(toolKeywords.get(term));
    return index.includes(term);
  });
}
function toolDirectory() {
  const common = ["文本","图片","视频","转换","生成","压缩","倒计时"];
  const category = '<select id="toolCategory" aria-label="'+tr("工具分类")+'"><option value="">'+tr("全部分类")+'</option>'+
    [...new Set(tools.map(t=>t.group))].map(group=>'<option>'+esc(group)+'</option>').join("")+'</select>';
  const chip = word => '<button type="button" data-keyword="'+esc(word)+'" aria-pressed="false">'+
    esc(word ? keywordLabel(word) : tr("全部"))+'</button>';
  const cards = tools.map(tool=>
    '<div class="toolCard" id="tool-'+tool.id+'">'+
      '<a class="entry" '+link(tool.href || "#tools/"+tool.id)+'>'+badge(tool)+
        '<span class="label"><strong>'+esc(tool.title)+'</strong><small>'+esc(tool.desc)+'</small></span>'+
        icon("caret-right")+'</a>'+
      '<div class="toolKeywords">'+tool.keywords.map(chip).join("")+'</div>'+
    '</div>').join("");
  return '<div class="toolBar">'+category+'<div class="toolFilters" role="group" aria-label="常用关联词">'+
    ["", ...common].map(chip).join("")+'</div><span role="status" id="toolCount"></span></div>'+
    '<div id="toolGrid">'+cards+'</div>'+
    '<div class="empty" id="noTools" hidden><p>没有匹配的工具</p><button class="secondary" data-keyword="">清除筛选</button></div>';
}
function filteringTools() {
  return $("#scope")?.value==="tools";
}
function filterTools() {
  const category = $("#toolCategory").value;
  const text = filteringTools() ? normalizeTerm(query.value) : "";
  const terms = text.split(/\s+/);
  let count = 0;
  for (const tool of tools) {
    const card = document.getElementById("tool-"+tool.id);
    card.hidden = Boolean(category && tool.group!==category) || !matchesTerms(tool,terms);
    if (!card.hidden) count++;
  }
  for (const button of document.querySelectorAll("[data-keyword][aria-pressed]")) {
    button.setAttribute("aria-pressed",text ? toolKeywords.get(text)===button.dataset.keyword : !category && !button.dataset.keyword);
  }
  $("#toolCount").textContent = count===1 ? tr("共 1 个工具") : tr("共 {n} 个工具").replace("{n}",count);
  $("#noTools").hidden = count!==0;
}
function mountToolDirectory() {
  query.insertAdjacentHTML("beforebegin",'<select id="scope" aria-label="'+tr("搜索范围")+'">'+
    '<option value="tools">'+tr("工具")+'</option><option value="all">'+tr("全站")+'</option></select>');
  const scope = $("#scope");
  $("#toolCategory").onchange = filterTools;
  function setScope() {
    const localOnly = filteringTools();
    query.setAttribute("role",localOnly ? "searchbox" : "combobox");
    query.setAttribute("aria-label",tr(localOnly ? "筛选工具" : "全站搜索"));
    query.setAttribute("aria-controls",localOnly ? "toolGrid" : "results");
    if (localOnly) query.removeAttribute("aria-autocomplete");
    else query.setAttribute("aria-autocomplete","list");
    fitSearch();
    hideResults();
    if (!localOnly) filterTools();
    search();
  }
  scope.onchange = ()=>{ setScope(); query.focus(); };
  $("#content").addEventListener("click",event=>{
    const button = event.target.closest("[data-keyword]");
    if (!button) return;
    if (!button.dataset.keyword) $("#toolCategory").value = "";
    const word = button.getAttribute("aria-pressed")==="true" ? "" : button.dataset.keyword;
    query.value = keywordLabel(word);
    scope.value = "tools";
    setScope();
    if (button.closest(".toolCard, #noTools")) {
      if (!button.offsetWidth) $(".toolFilters button").focus({preventScroll:true});
      const bar = $(".toolBar");
      if (bar.getBoundingClientRect().top < $("header").offsetHeight) bar.scrollIntoView({block:"start"});
    }
  });
  setScope();
}
function section(key) {
  if (key === "home") return home();
  if (key === "tools") return toolDirectory();
  if (key === "projects") return '<section>'+heading("我的作品")+rows(projects,key)+'</section>'+
    '<section>'+heading("推荐项目")+rows(recommendedProjects,key)+'</section>';
  if (key === "github") return starBrowser();
  if (key === "works" || key === "resources") return overview(key);
  if (key === "library") return rows(libraryLinks,key,"libraryGrid");
  if (key === "lists") return collections.map(c=>'<section>'+heading(esc(c.title))+rows(c.items,key)+'</section>').join("");
  if (key === "releases") return releases.map(s =>
    '<div class="release">'+badge(s)+'<div><h3>'+esc(s.title)+(s.version ? ' <small>v'+esc(s.version)+'</small>' : '')+'</h3><p>'+esc(s.desc)+'</p></div>'+
    '<div class="actions"><a class="primary" '+link(s.href)+'>打开</a>'+
    (s.source ? '<a class="secondary" '+link(s.source)+'>本地版源码'+icon("arrow-up-right")+'</a>' :
      '<a class="secondary" href="'+esc(local(s.download))+'" download>下载'+icon("download-simple")+'</a>')+'</div></div>'
  ).join("");
  if (key === "articles") return articleRows();
  const filters = key === "ai" ? '<div class="filter">'+["全部", ...new Set(ai.map(item=>item.group))].map((label,i) =>
    '<button aria-pressed="'+(i===0)+'">'+label+'</button>').join("")+'</div>' : "";
  return filters+rows(groups[key],key);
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
  } else {
    dispose = renderTool(item.id, panel);
  }
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector("textarea, input:not([type=color]), #panel button")?.focus({preventScroll:true});
}
function navigate() {
  const [key,id] = location.hash.slice(1).split("/");
  const standalone = id && ["tools","articles","lab"].includes(key) && groups[key].find(t=>t.id===id && t.href);
  if (standalone) {
    const destination = new URL(local(standalone.href));
    if (new URL(location.href).searchParams.has("lang")) destination.searchParams.set("lang",locale);
    location.replace(destination);
    return;
  }
  // Preserve links shared before the directories had their own files.
  const legacy = key==="data" ? (id==="brands" ? "blacklist" : "library") : key;
  if ((!id || key==="data") && Object.hasOwn(pages,legacy)) {
    const destination = pages[legacy];
    location.replace(destination.redirectFrom ? destination.href : local(destination.href) + location.search);
    return;
  }
  toggleMenu(false);
  if (!filteringTools()) resetSearch();
  const item = id && directory.find(o=>o.href===location.hash);
  document.title = (item?.title || pages[page]?.title || tr("工具与资源")) + " · Toolbox";
  if (location.hash === "#quick") $("#quick")?.scrollIntoView({block:"start"});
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
  history.replaceState(null,"",location.pathname+location.search);
  navigate();
}
$("#close").onclick = closePanel;
dialog.oncancel = event => { event.preventDefault(); closePanel(); };
dialog.onclick = event => {
  if (event.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closePanel();
};
function showBranch(active) {
  for (const button of document.querySelectorAll(".branch button")) {
    const open = active === button;
    button.setAttribute("aria-expanded", open);
    document.getElementById(button.getAttribute("aria-controls")).hidden = !open;
  }
}
$("#navigation").onclick = e=>{
  const button = e.target.closest(".branch button");
  if (button) showBranch(button.getAttribute("aria-expanded")==="true" ? null : button);
};
function toggleMenu(open) {
  if (!open) showBranch(null);
  $("#menu").setAttribute("aria-expanded",open);
  $("#navigation").classList.toggle("open",open);
}
$("#menu").onclick = () => toggleMenu($("#menu").getAttribute("aria-expanded") !== "true");
$("#top").onclick = () => window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"});
$("#content").onclick = e => {
  const button = e.target.closest(".filter button");
  if (!button) return;
  const category = button.textContent;
  for (const b of document.querySelectorAll(".filter button")) {
    b.setAttribute("aria-pressed", b===button);
  }
  $("#content .rows").outerHTML = rows(ai.filter(t=>category===tr("全部") || t.group===category),"ai");
};

// Combobox keeps input focus while the highlighted result changes.
let selected = -1;
if (/Mac|iPhone|iPad/.test(navigator.platform)) $("kbd").textContent = "⌘ K";
function hideResults() {
  results.hidden = true;
  if (filteringTools()) query.removeAttribute("aria-expanded");
  else query.setAttribute("aria-expanded","false");
  query.removeAttribute("aria-activedescendant");
}
function resetSearch() {
  hideResults();
  query.value = "";
  $("#clear").hidden = true;
  $("kbd").hidden = false;
  if (filteringTools()) filterTools();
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
  const text = normalizeTerm(query.value);
  $("#clear").hidden = !query.value;
  $("kbd").hidden = !!query.value;
  if (filteringTools()) return filterTools();
  if (!text) return hideResults();
  const terms = text.split(/\s+/);
  const hits = searchIndex.filter(o=>matchesTerms(o,terms))
    .sort((a,b)=>Number(b.title.toLowerCase().includes(text))-Number(a.title.toLowerCase().includes(text)));
  results.innerHTML = hits.map((o,i)=>'<a role="option" id="result'+i+'" '+link(o.href)+'>'+badge(o)+
    '<strong>'+esc(o.owner ? o.owner+'/'+o.title : o.title)+'</strong><small>'+(o.desc==="查看分类" ? tr("分类") : pages[o.key].title)+'</small></a>').join("") ||
    '<p class="empty">'+tr("没有找到匹配的内容，试试其他关键词。")+'</p>';
  results.hidden = false;
  query.setAttribute("aria-expanded","true");
  selected = -1;
  query.removeAttribute("aria-activedescendant");
  if (hits.length) highlight(0);
}
query.oninput = query.onfocus = search;
query.onkeydown = e => {
  if (filteringTools() && !e.isComposing && e.key==="Enter") {
    e.preventDefault();
    const links = document.querySelectorAll(".toolCard:not([hidden]) a");
    if (links.length===1) links[0].click();
    else links[0]?.focus();
    return;
  }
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
  if (!e.target.closest("#menu, .branch button")) toggleMenu(false);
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
  if (!e.target.closest("nav, #menu")) toggleMenu(false);
  else if (!e.target.closest(".branch")?.querySelector('button[aria-expanded="true"]')) showBranch(null);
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
  if (e.key==="Escape") {
    const active = $('.branch button[aria-expanded="true"]');
    if (active) { showBranch(null); active.focus(); return; }
    if ($("#navigation").classList.contains("open")) $("#menu").focus();
    resetSearch(); query.blur(); toggleMenu(false);
  }
});
$("#content").innerHTML = section(page);
bindLabels($("#content"));
DawnButtons.mount();
if (page==="github") mountStars();
if (page==="tools") mountToolDirectory();
const currentFile = pages[page]?.href || "index.html";
for (const anchor of document.querySelectorAll("nav a, .siblings a")) {
  if (anchor.href === local(currentFile)) {
    anchor.setAttribute("aria-current","page");
    anchor.closest(".submenu")?.parentElement.classList.add("active");
  }
}
// When storage is unavailable, keep an explicit language choice across pages.
if (new URL(location.href).searchParams.has("lang")) {
  for (const anchor of document.querySelectorAll("a[href]")) {
    if (anchor.href !== pages.blacklist.href && anchor.href.startsWith(local("./")) && !anchor.getAttribute("href").startsWith("#") && !anchor.hasAttribute("download")) {
      const destination = new URL(anchor.href);
      destination.searchParams.set("lang",locale);
      anchor.href = destination.href;
    }
  }
}
window.addEventListener("hashchange",navigate);
navigate();
