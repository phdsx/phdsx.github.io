(() => {
  const $ = s => document.querySelector(s);
  const lang = window.toolLocale;
  const i = ["zh-CN","zh-TW","en"].indexOf(lang);
  const t = (...labels) => labels[i];
  const params = new URLSearchParams(location.search);
  const frame = $(".viewport iframe");
  const outside = game => game.url.startsWith("https://");
  const categories = {
    all:["全部","全部","All"], simulation:["模拟经营","模擬經營","Simulation"],
    arcade:["动作街机","動作街機","Arcade"], puzzle:["益智休闲","益智休閒","Puzzle"],
    board:["棋牌对弈","棋牌對弈","Board & cards"], strategy:["策略","策略","Strategy"],
    sports:["体育","體育","Sports"]
  };
  const state = () => {
    const query = new URLSearchParams(params);
    query.delete("play");
    return "games.html" + (query.size ? "?" + query : "");
  };

  if (frame) {
    const game = gameList.find(g => g.id === params.get("play") && !outside(g));
    if (!game) return location.replace(state());
    const title = $(".scene-name");
    [title.textContent,title.dataset.tw,title.dataset.en] = game.title;
    document.title = game.title[i] + " · Toolbox";
    $("toolbox-bar").shadowRoot.querySelector(".back").href = state();
    frame.title = game.title[i];
    $(".expand").href = frame.src = game.url + "?lang=" + lang;
    frame.addEventListener("load", () => frame.focus());
    return;
  }

  let category = Object.hasOwn(categories, params.get("category")) ? params.get("category") : "all";
  const input = $("#find");
  input.value = (params.get("q") || "").slice(0,80);
  input.placeholder = t("搜索游戏","搜尋遊戲","Search games");
  input.setAttribute("aria-label",input.placeholder);
  $("footer a").textContent = t("来源与许可","來源與授權","Credits and licenses");
  const buttons = Object.entries(categories).map(([key,names]) => {
    const b = document.createElement("button");
    b.textContent = names[i];
    b.value = key;
    b.onclick = () => { category = key; render(); };
    $(".filters").append(b);
    return b;
  });
  const normalize = s => s.normalize("NFKC").toLowerCase().replace(/[\s·-]+/g,"");
  const cards = gameList.map(game => {
    const a = document.createElement("a");
    const out = outside(game);
    a.className = "tile";
    const img = document.createElement("img");
    img.src = game.cover;
    img.alt = "";
    img.loading = "lazy";
    const label = document.createElement("div");
    const h = document.createElement("h3");
    h.textContent = game.title[i];
    const p = document.createElement("p");
    p.textContent = game.desc[i];
    label.append(h,p);
    const action = document.createElement("span");
    action.textContent = out ? t("前往 ↗","前往 ↗","Visit ↗") : t("开始","開始","Play");
    if (out) {
      a.href = i === 2 ? game.url.replace("/zh/","/en/") : game.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.title = new URL(a.href).hostname;
    }
    a.append(img,label,action);
    $(".games").append(a);
    const terms = [game.id,...game.title,...game.desc,...categories[game.category]].map(normalize);
    return {game,a,terms};
  });
  function render() {
    const q = normalize(input.value);
    input.value ? params.set("q",input.value) : params.delete("q");
    category === "all" ? params.delete("category") : params.set("category",category);
    history.replaceState(null,"",state());
    buttons.forEach(b=>b.setAttribute("aria-pressed",String(b.value===category)));
    let count = 0;
    for (const {game,a,terms} of cards) {
      a.hidden = (category !== "all" && game.category !== category) || !terms.some(s=>s.includes(q));
      if (!a.hidden) count++;
      if (!outside(game)) {
        const query = new URLSearchParams(params);
        query.set("play",game.id);
        a.href = "play.html?" + query;
      }
    }
    $("#section").textContent = category==="all" ? t("全部游戏","全部遊戲","All games") : categories[category][i];
    $(".total").textContent = count + t(" 款游戏"," 款遊戲",count===1 ? " game":" games");
    $("#reset").hidden = count !== 0;
  }
  $("#reset").textContent = t("没有匹配的游戏，清空筛选","沒有相符的遊戲，清除篩選","No games found. Clear filters");
  $("#reset").onclick = () => { input.value=""; category="all"; render(); input.focus(); };
  input.oninput = render;
  render();
})();
