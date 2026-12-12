function renderTool(id, panel) {
  const find = selector => panel.querySelector(selector);
  const textInput = '<textarea id="source" aria-label="原始文本" placeholder="在这里输入或粘贴文本" rows="6"></textarea>';
  const field = (label, name, type, initial, extra="") =>
    '<label>'+label+'<input id="'+name+'" type="'+type+'" value="'+initial+'" '+extra+'></label>';
  function form(content, actions = []) {
    panel.innerHTML = content + '<div class="actions">'+actions.map((a,i) =>
      '<button class="'+(i?"secondary":"primary")+'">'+a+'</button>').join("")+'</div><output aria-live="polite"></output>';
    bindLabels(panel);
    const output = find("output");
    const result = (value,error=false) => {
      output.classList.toggle("error",error);
      output.textContent = tr(value);
    };
    return { result, output, buttons: [...panel.querySelectorAll(".actions button")] };
  }
  function copyButton(button, read) {
    const label = button.textContent;
    let timer;
    button.onclick = async () => {
      const value = read();
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        button.textContent = tr("已复制");
      } catch {
        button.textContent = tr("请手动复制");
      }
      clearTimeout(timer);
      timer = setTimeout(()=>button.textContent=label,1600);
    };
  }
  const transforms = {
    json: ["格式化","压缩",(v, reverse) => JSON.stringify(JSON.parse(v),null,reverse?0:2)],
    url: ["编码","解码",(v, reverse) => reverse ? decodeURIComponent(v) : encodeURIComponent(v)],
    base64: ["编码","解码",(v, reverse) => {
      if (reverse) return new TextDecoder("utf-8",{fatal:true}).decode(Uint8Array.from(atob(v),c=>c.charCodeAt(0)));
      const bytes = new TextEncoder().encode(v);
      let binary = "";
      for (let i=0; i<bytes.length; i+=8192) binary += String.fromCharCode(...bytes.subarray(i,i+8192));
      return btoa(binary);
    }],
    clean: ["去除重复行","去除空行",(v, reverse) => {
      const lines = v.split(/\r?\n/);
      return (reverse ? lines.filter(l=>l.trim()) : [...new Set(lines)]).join("\n");
    }]
  };
  if (Object.hasOwn(transforms,id)) {
    const [first,second,convert] = transforms[id];
    const {buttons,result} = form(textInput,[first,second,"复制","清空"]);
    const input = find("#source");
    if (id==="json") input.placeholder = tr("粘贴 JSON，例如")+' {"name":"Toolbox","items":[1,2]}';
    input.oninput = () => result("");
    [0,1].forEach(i=> buttons[i].onclick = () => {
      try {
        if (!input.value) return result("请先输入内容。",true);
        input.value = convert(input.value,!!i);
        result("");
      } catch(e) {
        result(id==="json" ? tr("JSON 格式有误。")+e.message : "无法转换，请检查输入的编码和字符。",true);
      }
    });
    copyButton(buttons[2],()=>input.value);
    buttons[3].onclick = () => { input.value=""; result(""); input.focus(); };
  } else if (id==="count") {
    const {result,buttons} = form(textInput,["清空"]);
    const input = find("#source");
    const count = () => {
      const v = input.value;
      const chars = typeof Intl.Segmenter==="function" ? Array.from(new Intl.Segmenter("zh").segment(v)).length : Array.from(v).length;
      result([tr("字符")+" "+chars,tr("汉字")+" "+(v.match(/\p{Script=Han}/gu)||[]).length,
        tr("英文单词")+" "+(v.match(/[a-z]+(?:['-][a-z]+)*/gi)||[]).length,tr("UTF-8 字节")+" "+new TextEncoder().encode(v).length].join("　"));
    };
    buttons[0].onclick = () => { input.value=""; input.focus(); count(); };
    input.oninput=count;
    count();
  } else if (id==="qr") {
    const {buttons,result} = form(textInput+'<canvas aria-label="生成的二维码" hidden></canvas>',["生成二维码","下载 PNG"]);
    const input = find("#source"), canvas = find("canvas");
    input.placeholder=tr("输入网址或文字");
    const invalidate = () => { canvas.hidden=true; buttons[1].disabled=true; result(""); };
    invalidate();
    input.oninput = invalidate;
    buttons[0].onclick = () => {
      invalidate();
      if (!input.value.trim()) return result("请输入网址或文字。",true);
      try {
        if (input.value.length>2400) throw Error();
        qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
        const qr = qrcode(0,"M");
        qr.addData(input.value,"Byte");
        qr.make();
        const n = qr.getModuleCount();
        const s = Math.max(4,Math.floor(920/(n+8)));
        canvas.width = canvas.height = (n+8)*s;
        canvas.style.width = "280px";
        const c = canvas.getContext("2d");
        c.fillStyle="#fff"; c.fillRect(0,0,canvas.width,canvas.height);
        c.fillStyle="#000";
        for (let y=0;y<n;y++) for (let x=0;x<n;x++) {
          if (qr.isDark(y,x)) c.fillRect((x+4)*s,(y+4)*s,s,s);
        }
        canvas.hidden=false;
        buttons[1].disabled=false;
      } catch { result("内容过长，请缩短后再生成。",true); }
    };
    buttons[1].onclick = () => {
      const link = document.createElement("a");
      link.href=canvas.toDataURL(); link.download="qrcode.png"; link.click();
    };
  } else if (id==="time") {
    const {buttons,result} = form(field("Unix 时间戳","timestamp","number","")+
      '<label>单位<select><option value="1000">秒</option><option value="1">毫秒</option></select></label>'+
      field("本地时间","date","datetime-local","","step=0.001"),["转为日期","转为时间戳","当前时间"]);
    const ts=find("#timestamp"), local=find("#date"), unit=find("select");
    let last;
    const show = date => {
      if (!Number.isFinite(+date) || date.getFullYear()<1 || date.getFullYear()>9999) return result("请检查时间范围。",true);
      last = date;
      ts.value = Math.floor(+date / Number(unit.value));
      local.value = new Date(+date-date.getTimezoneOffset()*60000).toISOString().slice(0,-1);
      result("UTC　"+date.toISOString());
    };
    buttons[0].onclick = () => ts.value ? show(new Date(+ts.value*Number(unit.value))) : result("请输入时间戳。",true);
    buttons[1].onclick = () => show(new Date(local.value));
    buttons[2].onclick = () => show(new Date());
    unit.onchange = () => { if (last) show(last); };
    ts.oninput = local.oninput = () => { last=null;result(""); };
    show(new Date());
  } else if (id==="color") {
    const {buttons,result} = form(field("点选颜色","picker","color","#007aff")+
      '<div class="split">'+field("HEX","hex","text","#007AFF")+field("RGB","rgb","text","0, 122, 255")+'</div>',["复制 HEX","复制 RGB"]);
    const picker=find("#picker"),hex=find("#hex"),rgb=find("#rgb");
    const update = (value,editing) => {
      if (editing==="rgb") {
        const parts=value.replace(/^rgb\(|\)$/gi,"").split(/\s*,\s*|\s+/);
        if(parts.length!==3 || parts.some(p=>!/^\d{1,3}$/.test(p)||+p>255)) return result("请输入三个 0 到 255 的数值。",true);
        value=parts.map(p=>Number(p).toString(16).padStart(2,"0")).join("");
      }
      value=value.replace(/^#/,"");
      if (/^[a-f\d]{3}$/i.test(value)) value=Array.from(value,c=>c+c).join("");
      if (!/^[a-f\d]{6}$/i.test(value)) return result("请输入 3 位或 6 位十六进制颜色。",true);
      picker.value="#"+value.toLowerCase();
      if (editing!=="hex") hex.value=picker.value.toUpperCase();
      if (editing!=="rgb") rgb.value=value.match(/../g).map(v=>parseInt(v,16)).join(", ");
      result("");
    };
    [picker,hex,rgb].forEach(el=>el.oninput=()=>update(el.value.trim(),el.id));
    copyButton(buttons[0],()=>picker.value.toUpperCase());
    copyButton(buttons[1],()=>"rgb("+rgb.value.replace(/^rgb\(|\)$/gi,"")+")");
  } else if (id==="days") {
    const date = new Date(),today = new Date(+date-date.getTimezoneOffset()*60000).toISOString().slice(0,10);
    const {result} = form('<div class="split">'+field("起始日期","from","date",today)+field("结束日期","to","date",today)+'</div>');
    const show = () => {
      const days=Math.abs(find("#to").valueAsNumber-find("#from").valueAsNumber)/86400000;
      result(Number.isFinite(days) ? tr("相隔 {0} 天，首尾都计入共 {1} 天。").replace("{0}",days).replace("{1}",days+1) : "请选择两个日期。");
    };
    find("#from").onchange=find("#to").onchange=show;
    show();
  } else if (id==="units") {
    const names=["B","KiB","MiB","GiB","TiB"];
    const {result}=form(field("文件大小","size","number",1,'min="0" step="any"')+
      '<label>单位<select>'+names.map(n=>'<option>'+n+'</option>').join("")+'</select></label>');
    const select=find("select"),input=find("#size");
    select.selectedIndex=2;
    const show = () => {
      const bytes=+input.value * 1024**select.selectedIndex;
      result(!input.value || bytes<0 || !Number.isFinite(bytes) ? "请输入有效的非负数值。" :
        names.map((n,i)=>Number((bytes/1024**i).toPrecision(12))+" "+n).join("\n"));
    };
    select.onchange=input.oninput=show;
    show();
  } else if (id==="uuid") {
    const {result,output,buttons}=form("",["重新生成","复制"]);
    buttons[0].onclick=()=> {
      const bytes=crypto.getRandomValues(new Uint8Array(16));
      bytes[6]=(bytes[6]&15)|64;
      bytes[8]=(bytes[8]&63)|128;
      result(Array.from(bytes,(v,i)=>([4,6,8,10].includes(i)?"-":"")+v.toString(16).padStart(2,"0")).join(""));
    };
    buttons[0].click();
    copyButton(buttons[1],()=>output.textContent);
  } else if (id==="gradient") {
    const {result,output,buttons}=form('<div class="swatch"></div><div class="split">'+field("起点","start","color","#1387ff")+field("终点","end","color","#ffb4ea")+'</div>'+field("角度","angle","range",125,'min="0" max="360"'),["复制 CSS"]);
    const show=()=>{
      const bg="linear-gradient("+find("#angle").value+"deg, "+find("#start").value+", "+find("#end").value+")";
      find(".swatch").style.background=bg;
      result("background: "+bg+";");
    };
    panel.querySelectorAll("input").forEach(el=>el.oninput=show);
    show();
    copyButton(buttons[0],()=>output.textContent);
  } else if (id==="flow") {
    const {buttons}=form('<canvas width="900" height="610" aria-label="移动指针改变粒子轨迹"></canvas><p class="help">在画面里拖动，改变光点的旋转中心。</p>',["暂停"]);
    const canvas=find("canvas"), c=canvas.getContext("2d");
    let x=450,y=305,tx=x,ty=y,frame,running=true;
    const points=Array.from({length:340},()=>({r:35+320*Math.random(),a:Math.random()*Math.PI*2}));
    canvas.onpointermove=canvas.onpointerdown=e=>{
      const box=canvas.getBoundingClientRect();
      tx=(e.clientX-box.left)*900/box.width;
      ty=(e.clientY-box.top)*610/box.height;
    };
    function draw() {
      x+=(tx-x)*.05;y+=(ty-y)*.05;
      c.fillStyle="rgba(9,12,34,.13)"; c.fillRect(0,0,900,610);
      points.forEach(p=>{
        p.a+=2.6/p.r;
        const a=p.a,pulse=p.r+14*Math.cos(a*4+p.r/33);
        c.fillStyle="hsl("+(185+p.r/3)+" 98% 77%)";
        c.beginPath();c.arc(x+Math.cos(a)*pulse,y+Math.sin(a)*pulse*.73,2,0,Math.PI*2);c.fill();
      });
      frame=requestAnimationFrame(draw);
    }
    c.fillStyle="#090c22";c.fillRect(0,0,900,610);
    draw();
    buttons[0].onclick=()=>{
      running=!running;
      if (running) draw(); else cancelAnimationFrame(frame);
      buttons[0].textContent=tr(running?"暂停":"继续");
    };
    if(matchMedia("(prefers-reduced-motion: reduce)").matches) buttons[0].click();
    return ()=>cancelAnimationFrame(frame);
  }
}
