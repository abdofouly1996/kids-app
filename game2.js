(function(){
  if(window.__kcLoaded)return; window.__kcLoaded=1;
  var LET="ا ب ت ث ج ح خ د ر ز س ش ص ض ط ع ف ق ك ل م ن ه و ي".split(" ");
  var NUM="١ ٢ ٣ ٤ ٥ ٦ ٧ ٨ ٩".split(" ");
  var COL=[["أحمر","#ef4444"],["أزرق","#3b82f6"],["أخضر","#22c55e"],["أصفر","#eab308"],["برتقالي","#f97316"],["بنفسجي","#a855f7"],["وردي","#ec4899"],["بني","#b45309"]];
  var css=document.createElement("style");
  css.textContent=".kc-ov{position:fixed;inset:0;z-index:99990;display:flex;flex-direction:column;background:radial-gradient(120% 90% at 50% 0%,#3b2a7a 0%,#1e1b4b 60%,#0f0d2e 100%);direction:rtl;font-family:system-ui,-apple-system,'Segoe UI',Tahoma,sans-serif;color:#fff;touch-action:manipulation}"+
   ".kc-top{display:flex;align-items:center;gap:8px;padding:10px 12px}"+
   ".kc-back{background:#fff;color:#1e1b4b;border:0;border-radius:999px;padding:10px 16px;font-size:17px;font-weight:700;font-family:inherit}"+
   ".kc-prompt{flex:1;text-align:center;font-size:22px;font-weight:800;text-shadow:0 2px 8px rgba(0,0,0,.4)}"+
   ".kc-score{background:rgba(255,255,255,.16);border-radius:999px;padding:8px 14px;font-size:17px;font-weight:700}"+
   ".kc-play{position:relative;flex:1;overflow:hidden}"+
   ".kc-b{position:absolute;left:0;top:0;display:flex;align-items:center;justify-content:center;border-radius:50%;background:#fff;color:#1e1b4b;font-weight:800;box-shadow:0 6px 16px rgba(0,0,0,.35);user-select:none;cursor:pointer;will-change:transform}"+
   ".kc-b.pop{animation:kcp .28s ease-out forwards}"+
   ".kc-b.bad{animation:kcb .3s ease-in-out}"+
   "@keyframes kcp{to{transform:scale(1.7);opacity:0}}@keyframes kcb{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}"+
   ".kc-win{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(15,13,46,.92);font-size:26px;font-weight:800;text-align:center;padding:20px}"+
   ".kc-btn{background:#22c55e;color:#fff;border:0;border-radius:999px;padding:14px 30px;font-size:20px;font-weight:800;font-family:inherit}"+
   ".kc-dot{width:12px;height:12px;border-radius:50%;display:inline-block;margin:0 3px;background:rgba(255,255,255,.3)}.kc-dot.on{background:#fde047}";
  document.head.appendChild(css);

  var ov,play,promptEl,scoreEl,levelEl,timer,items,level=1,catches=0,need=5,raf=0;

  function stars(){try{return parseInt(localStorage.getItem("kg_stars")||"0",10)||0}catch(e){return 0}}
  function addStar(){try{localStorage.setItem("kg_stars",String(stars()+1))}catch(e){}}

  function pick(a){return a[Math.floor(Math.random()*a.length)]}

  function build(){
    play.innerHTML="";
    items=[];
    var kind=pick(["letters","numbers","colors","letters","numbers"]);
    var pool, target, label;
    if(kind==="letters"){pool=LET.slice();target=pick(pool);label="\u062F\u0648\u0633 \u0639\u0644\u0649 \u062D\u0631\u0641: "+target}
    else if(kind==="numbers"){pool=NUM.slice();target=pick(pool);label="\u062F\u0648\u0633 \u0639\u0644\u0649 \u0631\u0642\u0645: "+target}
    else{pool=COL.slice();var t=pick(pool);target=t[0];label="\u062F\u0648\u0633 \u0639\u0644\u0649 \u0627\u0644\u0644\u0648\u0646: "+t[0]}
    promptTarget=target;
    promptEl.textContent=label;
    scoreEl.textContent="\u{1F3AF} "+catches+"/"+need;
    var n=Math.min(3+level,8);
    var chosen=[target],guard=0;
    while(chosen.length<n&&guard++<300){
      var c=pick(pool);
      var v=(kind==="colors")?c[0]:c;
      if(chosen.indexOf(v)<0)chosen.push(v);
    }
    chosen.sort(function(){return Math.random()-.5});
    requestAnimationFrame(function(){
      var W=play.clientWidth||360,H=play.clientHeight||480;
      var size=Math.max(58,Math.min(92,Math.round(W/(n/2+1.3))));
      for(var i=0;i<chosen.length;i++){
        var v2=chosen[i],b=document.createElement("div");
        b.className="kc-b";b.style.width=size+"px";b.style.height=size+"px";b.style.fontSize=Math.round(size*.5)+"px";
        if(kind==="colors"){
          var cc="#ccc";for(var q=0;q<COL.length;q++)if(COL[q][0]===v2)cc=COL[q][1];
          b.style.background=cc;
        }else{b.textContent=v2}
        var sp=(0.35+level*0.12)*(0.6+Math.random()*0.8);
        var ang=Math.random()*Math.PI*2;
        var o={el:b,v:v2,x:Math.random()*Math.max(1,W-size),y:Math.random()*Math.max(1,H-size),vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,size:size,hit:false};
        b.style.transform="translate("+Math.round(o.x)+"px,"+Math.round(o.y)+"px)";
        (function(oo){b.addEventListener("pointerdown",function(ev){ev.preventDefault();tap(oo)})})(o);
        play.appendChild(b);items.push(o);
      }
      startLoop();
    });
  }

  function startLoop(){
    cancelAnimationFrame(raf);
    var last=0;
    function step(t){
      if(!last)last=t;
      var dt=Math.min(32,t-last)/16.7;last=t;
      var W=play.clientWidth,H=play.clientHeight;
      for(var i=0;i<items.length;i++){
        var o=items[i];if(o.hit)continue;
        o.x+=o.vx*dt;o.y+=o.vy*dt;
        if(o.x<0){o.x=0;o.vx=-o.vx}
        if(o.y<0){o.y=0;o.vy=-o.vy}
        if(o.x>W-o.size){o.x=W-o.size;o.vx=-o.vx}
        if(o.y>H-o.size){o.y=H-o.size;o.vy=-o.vy}
        o.el.style.transform="translate("+o.x+"px,"+o.y+"px)";
      }
      raf=requestAnimationFrame(step);
    }
    raf=requestAnimationFrame(step);
  }

  function tap(o){
    if(o.hit)return;
    if(o.v===promptTarget){o.hit=true;o.el.classList.add("pop");catches++;scoreEl.textContent="🎯 "+catches+"/"+need;
      if(catches>=need){levelUp()}else{setTimeout(build,320)}
    }else{
      o.el.classList.add("bad");setTimeout(function(){o.el.classList.remove("bad")},320);
    }
  }
  var promptTarget="";

  function levelUp(){
    cancelAnimationFrame(raf);
    var win=document.createElement("div");win.className="kc-win";
    if(level>=5){
      win.innerHTML="<div>خلصت كل المستويات! 🏆</div><div style='font-size:18px;font-weight:600;opacity:.85'>شاطر أوي 👏</div>";
      var b1=document.createElement("button");b1.className="kc-btn";b1.textContent="العب تاني";b1.onclick=function(){level=1;catches=0;need=5;ov.removeChild(win);build()};
      var b2=document.createElement("button");b2.className="kc-btn";b2.style.background="#6366f1";b2.textContent="رجوع";b2.onclick=close;
      win.appendChild(b1);win.appendChild(b2);
    }else{
      win.innerHTML="<div>حلو أوي! 🎉</div><div style='font-size:18px;font-weight:600;opacity:.85'>نجمة جديدة ⭐</div>";
      addStar();
      var b3=document.createElement("button");b3.className="kc-btn";b3.textContent="المستوى اللي بعده";b3.onclick=function(){level++;catches=0;ov.removeChild(win);build()};
      win.appendChild(b3);
    }
    play.appendChild(win);
  }

  function open(){
    ov=document.createElement("div");ov.className="kc-ov";
    var top=document.createElement("div");top.className="kc-top";
    var back=document.createElement("button");back.className="kc-back";back.textContent="رجوع";back.onclick=close;
    promptEl=document.createElement("div");promptEl.className="kc-prompt";
    scoreEl=document.createElement("div");scoreEl.className="kc-score";
    top.appendChild(back);top.appendChild(promptEl);top.appendChild(scoreEl);
    play=document.createElement("div");play.className="kc-play";
    ov.appendChild(top);ov.appendChild(play);
    document.body.appendChild(ov);
    level=1;catches=0;need=5;
    build();
  }
  function close(){cancelAnimationFrame(raf);if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);ov=null}
  function mount(){
    var home=document.querySelector(".kg-home");
    if(!home)return false;
    if(home.querySelector(".kc-tile"))return true;
    var b=document.createElement("button");
    b.type="button";b.className="kc-tile";
    b.style.cssText="display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin:14px 0 4px;padding:16px 18px;border:0;border-radius:20px;background:linear-gradient(160deg,#22c55e,#0ea5e9);color:#fff;font-family:inherit;font-size:19px;font-weight:800;box-shadow:0 6px 18px rgba(34,197,94,.35)";
    b.innerHTML='<span style="font-size:30px;line-height:1">\u{1F3AF}</span><span>\u0627\u0635\u0637\u0627\u062F \u0627\u0644\u0635\u062D</span>';
    b.addEventListener("click",open);
    home.appendChild(b);
    return true;
  }
  var tries=0;
  var iv=setInterval(function(){if(mount()||++tries>60)clearInterval(iv)},500);
  try{new MutationObserver(function(){mount()}).observe(document.body,{childList:true,subtree:true})}catch(e){}
  window.__kcMount=mount;
  window.__kcOpen=open;
  window.__kcClose=close;
})();
