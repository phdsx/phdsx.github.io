/*!
Required Notice: Copyright 2026 清晨方白晓 (Fang Baixiao in the morning)
https://polyformproject.org/licenses/noncommercial/1.0.0
*/
const DawnButtons = (() => {
  const icons = {
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  };
  const icon = (name,size,weight=2) =>
    '<svg aria-hidden="true" viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="'+weight+'" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';

  function copy(button) {
    const label = button.textContent;
    const wrap = document.createElement("span");
    wrap.className = "cpy";
    wrap.innerHTML = '<span class="cpy-tip" role="status"></span>';
    button.before(wrap);
    wrap.append(button);
    button.classList.add("cpy-btn");
    button.setAttribute("aria-label",label);
    button.innerHTML = '<span class="tx" aria-hidden="true"><span class="a"></span><span class="b">'+icon("check",16,2.8)+'</span></span>';
    button.querySelector(".a").textContent = label;
    return (state,message="") => {
      wrap.classList.toggle("done",state==="done");
      wrap.classList.toggle("error",state==="error");
      wrap.firstElementChild.textContent = message;
    };
  }

  function mount() {
    const menu = document.querySelector("#menu");
    menu.innerHTML = '<span class="mm" aria-hidden="true"><i></i><i></i><i></i></span>';
    for (const button of document.querySelectorAll(".toolFilters button,.filter button")) {
      button.classList.add("chip");
      const label = document.createElement("span");
      label.append(...button.childNodes);
      button.append(label);
      button.insertAdjacentHTML("afterbegin","<b>"+icon("check",12,3)+"</b>");
    }
    const rings = [0,1].map(i=>'<circle cx="71" cy="48" r="44" style="animation-delay:'+(i*.14)+'s"/>').join("");
    for (const tile of document.querySelectorAll("body:not(.inner) #dock .appIcon")) {
      tile.insertAdjacentHTML("beforeend",'<span class="rp" aria-hidden="true"><svg viewBox="0 0 142 96">'+rings+'</svg></span>');
    }
  }
  return {copy,mount};
})();
