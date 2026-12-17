/* Nirman Architect's & Construction Ltd — frontend only.
   No backend, no database. Form data is NEVER stored (no localStorage/sessionStorage
   for personal data). Only the language preference uses localStorage. */
(function(){
"use strict";
var WA="8801811605349", EMAIL="nacorporation23@gmail.com";
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

/* ---------- language ---------- */
var lang="bn";
try{ lang=localStorage.getItem("nirman-lang")||"bn"; }catch(e){}
if(lang!=="en") lang="bn";
function applyLang(l){
  lang=l;
  document.documentElement.lang=l;
  $$("[data-bn]").forEach(function(el){
    var v=el.getAttribute("data-"+l);
    if(v!==null) el.textContent=v;
  });
  $$("[data-bn-ph]").forEach(function(el){
    var v=el.getAttribute("data-"+l+"-ph");
    if(v!==null) el.setAttribute("placeholder",v);
  });
  $$("[data-langblock]").forEach(function(el){
    el.hidden = el.getAttribute("data-langblock")!==l;
  });
  $$(".lang-switch button").forEach(function(b){
    b.setAttribute("aria-pressed", b.getAttribute("data-lang")===l ? "true":"false");
  });
  try{ localStorage.setItem("nirman-lang",l); }catch(e){}
  document.dispatchEvent(new CustomEvent("nirman:lang",{detail:l}));
}
$$(".lang-switch button").forEach(function(b){
  b.addEventListener("click",function(){ applyLang(b.getAttribute("data-lang")); });
});
applyLang(lang);
window.NirmanLang=function(){return lang};


/* ---------- hero slider ---------- */
(function(){
  var slides=$$("[data-hero-slider] .slide"), dots=$$(".hero-dots button");
  if(slides.length<2) return;
  var i=0, timer=null;
  var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function show(n){
    i=(n+slides.length)%slides.length;
    slides.forEach(function(sl,k){ sl.classList.toggle("active",k===i); });
    dots.forEach(function(d,k){ d.classList.toggle("active",k===i); });
  }
  function play(){ if(reduced) return; stop(); timer=setInterval(function(){show(i+1)},5500); }
  function stop(){ if(timer) clearInterval(timer); timer=null; }
  dots.forEach(function(d){ d.addEventListener("click",function(){ show(parseInt(d.getAttribute("data-slide"),10)); play(); }); });
  document.addEventListener("visibilitychange",function(){ document.hidden?stop():play(); });
  play();
})();

/* ---------- header / progress / to-top ---------- */
var header=$("header.site"), progress=$("#progress"), toTop=$(".to-top");
function onScroll(){
  var y=window.scrollY||0;
  if(header) header.classList.toggle("scrolled",y>10);
  var h=document.documentElement.scrollHeight-window.innerHeight;
  if(progress) progress.style.width=(h>0?(y/h*100):0)+"%";
  if(toTop) toTop.classList.toggle("show",y>600);
}
window.addEventListener("scroll",onScroll,{passive:true}); onScroll();
if(toTop) toTop.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"})});

/* ---------- mobile menu ---------- */
var burger=$(".burger"), panel=$(".mobile-panel");
function setMenu(open){
  if(!panel) return;
  panel.classList.toggle("open",open);
  document.body.classList.toggle("menu-open",open);
  if(burger) burger.setAttribute("aria-expanded",open?"true":"false");
  panel.setAttribute("aria-hidden",open?"false":"true");
}
if(burger) burger.addEventListener("click",function(){setMenu(true)});
$$(".mp-close",panel||document).forEach(function(b){b.addEventListener("click",function(){setMenu(false)})});
if(panel) $$("a",panel).forEach(function(a){a.addEventListener("click",function(){setMenu(false)})});
document.addEventListener("keydown",function(e){ if(e.key==="Escape") setMenu(false); });

/* ---------- reveal animations ---------- */
var io=("IntersectionObserver" in window)?new IntersectionObserver(function(entries){
  entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target);} });
},{threshold:.12,rootMargin:"0px 0px -40px 0px"}):null;
$$(".reveal,.img-reveal").forEach(function(el){
  if(io) io.observe(el); else el.classList.add("in");
});

/* ---------- FAQ accordion ---------- */
$$(".faq-item").forEach(function(item){
  var q=$(".faq-q",item), a=$(".faq-a",item);
  if(!q||!a) return;
  q.setAttribute("aria-expanded","false");
  q.addEventListener("click",function(){
    var open=item.classList.contains("open");
    $$(".faq-item.open").forEach(function(o){
      o.classList.remove("open");
      var oa=$(".faq-a",o), oq=$(".faq-q",o);
      if(oa) oa.style.maxHeight="0px";
      if(oq) oq.setAttribute("aria-expanded","false");
    });
    if(!open){
      item.classList.add("open");
      a.style.maxHeight=a.scrollHeight+"px";
      q.setAttribute("aria-expanded","true");
    }
  });
});

/* ---------- project filter + search ---------- */
var grid=$("#project-grid");
if(grid){
  var cards=$$(".proj-card",grid), empty=$("#project-empty"), search=$("#project-search"), active="all";
  function runFilter(){
    var q=search?search.value.trim().toLowerCase():"", shown=0;
    cards.forEach(function(c){
      var okCat=active==="all"||(c.getAttribute("data-cat")||"").split(" ").indexOf(active)>-1;
      var okQ=!q||(c.getAttribute("data-search")||"").toLowerCase().indexOf(q)>-1;
      var show=okCat&&okQ;
      c.style.display=show?"":"none";
      if(show) shown++;
    });
    if(empty) empty.hidden=shown!==0;
    var count=$("#project-count");
    if(count) count.textContent=shown;
  }
  $$(".chip[data-filter]").forEach(function(chip){
    chip.addEventListener("click",function(){
      $$(".chip[data-filter]").forEach(function(c){c.setAttribute("aria-pressed","false")});
      chip.setAttribute("aria-pressed","true");
      active=chip.getAttribute("data-filter");
      runFilter();
    });
  });
  if(search) search.addEventListener("input",runFilter);
  runFilter();
}

/* ---------- lightbox ---------- */
var lb=$("#lightbox");
if(lb){
  var lbImg=$("img",lb), lbCap=$(".lb-cap",lb), items=[], idx=0, touchX=null;
  function collect(scope){
    items=$$("[data-lightbox]",scope||document).map(function(el){
      return {src:el.getAttribute("data-lightbox"),cap:el.getAttribute("data-caption")||"",alt:el.getAttribute("data-alt")||""};
    });
  }
  function show(i){
    if(!items.length) return;
    idx=(i+items.length)%items.length;
    lbImg.src=items[idx].src; lbImg.alt=items[idx].alt;
    lbCap.textContent=items[idx].cap;
  }
  function openLb(el){
    var scope=el.closest("[data-gallery]")||document;
    collect(scope);
    var all=$$("[data-lightbox]",scope);
    show(all.indexOf(el));
    lb.classList.add("open");
    document.body.classList.add("menu-open");
    var c=$(".lb-close",lb); if(c) c.focus();
  }
  function closeLb(){ lb.classList.remove("open"); document.body.classList.remove("menu-open"); lbImg.src=""; }
  document.addEventListener("click",function(e){
    var t=e.target.closest?e.target.closest("[data-lightbox]"):null;
    if(t){ e.preventDefault(); openLb(t); }
  });
  $(".lb-close",lb).addEventListener("click",closeLb);
  $(".lb-prev",lb).addEventListener("click",function(){show(idx-1)});
  $(".lb-next",lb).addEventListener("click",function(){show(idx+1)});
  lb.addEventListener("click",function(e){ if(e.target===lb) closeLb(); });
  document.addEventListener("keydown",function(e){
    if(!lb.classList.contains("open")) return;
    if(e.key==="Escape") closeLb();
    if(e.key==="ArrowLeft") show(idx-1);
    if(e.key==="ArrowRight") show(idx+1);
  });
  lb.addEventListener("touchstart",function(e){touchX=e.touches[0].clientX},{passive:true});
  lb.addEventListener("touchend",function(e){
    if(touchX===null) return;
    var dx=e.changedTouches[0].clientX-touchX;
    if(Math.abs(dx)>45) show(idx+(dx<0?1:-1));
    touchX=null;
  },{passive:true});
}

/* ---------- forms: validation + WhatsApp generation (nothing stored) ---------- */
function fieldWrap(input){ return input.closest(".field"); }
function validateField(input){
  var wrap=fieldWrap(input), ok=true, v=(input.value||"").trim();
  if(input.hasAttribute("required")&&!v) ok=false;
  if(ok&&input.type==="email"&&v&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) ok=false;
  if(ok&&input.getAttribute("data-validate")==="phone"&&v&&v.replace(/\D/g,"").length<10) ok=false;
  if(wrap) wrap.classList.toggle("invalid",!ok);
  input.setAttribute("aria-invalid",ok?"false":"true");
  return ok;
}
function validateScope(scope){
  var ok=true, first=null;
  $$("input,select,textarea",scope).forEach(function(inp){
    if(inp.type==="radio"||inp.type==="checkbox") return;
    if(!validateField(inp)){ ok=false; if(!first) first=inp; }
  });
  // required radio groups
  var groups={};
  $$("input[type=radio][required]",scope).forEach(function(r){ groups[r.name]=groups[r.name]||[]; groups[r.name].push(r); });
  Object.keys(groups).forEach(function(name){
    var any=groups[name].some(function(r){return r.checked});
    var wrap=groups[name][0].closest(".field");
    if(wrap) wrap.classList.toggle("invalid",!any);
    if(!any){ ok=false; if(!first) first=groups[name][0]; }
  });
  if(first&&first.focus) first.focus();
  return ok;
}
$$("form[data-wa-form] input, form[data-wa-form] select, form[data-wa-form] textarea").forEach(function(inp){
  inp.addEventListener("blur",function(){ if(inp.type!=="radio"&&inp.type!=="checkbox") validateField(inp); });
  inp.addEventListener("input",function(){ var w=fieldWrap(inp); if(w) w.classList.remove("invalid"); });
});
function collectLines(form){
  var lines=[], title=form.getAttribute("data-wa-title")||"Website Inquiry";
  lines.push(title);
  lines.push("— Nirman Architect's & Construction Ltd website");
  lines.push("");
  $$("[data-label]",form).forEach(function(el){
    var label=el.getAttribute("data-label"), val="";
    if(el.type==="radio"||el.type==="checkbox"){
      if(el.checked) val=el.value;
      else return;
      // merge checkbox groups with same label
      var existing=lines.filter(function(l){return l.indexOf(label+": ")===0})[0];
      if(existing){ lines[lines.indexOf(existing)]=existing+", "+val; return; }
    }else{
      val=(el.value||"").trim();
      if(!val) return;
    }
    lines.push(label+": "+val);
  });
  return lines.join("\n");
}
function openWhatsApp(text){
  window.open("https://wa.me/"+WA+"?text="+encodeURIComponent(text),"_blank","noopener");
}
window.NirmanWA={collect:collectLines,open:openWhatsApp,validate:validateScope};

/* simple forms (contact / appointment / careers / estimate) */
$$("form[data-wa-form]:not([data-multistep])").forEach(function(form){
  form.addEventListener("submit",function(e){
    e.preventDefault();
    if(!validateScope(form)) return;
    openWhatsApp(collectLines(form));
    var done=$("[data-form-done]",form.parentNode||document);
    if(done) done.hidden=false;
  });
  var mailBtn=$("[data-mailto]",form);
  if(mailBtn) mailBtn.addEventListener("click",function(e){
    e.preventDefault();
    if(!validateScope(form)) return;
    var subject=encodeURIComponent(form.getAttribute("data-wa-title")||"Website Inquiry");
    window.location.href="mailto:"+EMAIL+"?subject="+subject+"&body="+encodeURIComponent(collectLines(form));
  });
});

/* multi-step inquiry */
var ms=$("form[data-multistep]");
if(ms){
  var steps=$$("[data-step]",ms), cur=0;
  var bar=$$(".steps-bar div",ms), label=$(".step-label",ms);
  var btnBack=$("[data-ms-back]",ms), btnNext=$("[data-ms-next]",ms), btnSend=$("[data-ms-send]",ms), review=$("#ms-review");
  function render(scroll){
    steps.forEach(function(s,i){ s.hidden=i!==cur; });
    bar.forEach(function(b,i){ b.classList.toggle("done",i<=cur); });
    if(label){
      label.setAttribute("data-bn","ধাপ "+(cur+1)+" / "+steps.length);
      label.setAttribute("data-en","Step "+(cur+1)+" of "+steps.length);
      label.textContent=lang==="bn"?label.getAttribute("data-bn"):label.getAttribute("data-en");
    }
    btnBack.style.visibility=cur===0?"hidden":"visible";
    btnNext.hidden=cur===steps.length-1;
    btnSend.hidden=cur!==steps.length-1;
    var mb=$("[data-mailto]",ms); if(mb) mb.hidden=cur!==steps.length-1;
    if(cur===steps.length-1&&review) review.textContent=collectLines(ms);
    if(scroll) ms.scrollIntoView({behavior:"smooth",block:"start"});
  }
  btnNext.addEventListener("click",function(){
    if(!validateScope(steps[cur])) return;
    cur=Math.min(cur+1,steps.length-1); render(true);
  });
  btnBack.addEventListener("click",function(){ cur=Math.max(cur-1,0); render(true); });
  ms.addEventListener("submit",function(e){
    e.preventDefault();
    if(!validateScope(ms)) return;
    openWhatsApp(collectLines(ms));
    var done=$("[data-form-done]"); if(done) done.hidden=false;
  });
  var mailBtn2=$("[data-mailto]",ms);
  if(mailBtn2) mailBtn2.addEventListener("click",function(e){
    e.preventDefault();
    if(!validateScope(ms)) return;
    window.location.href="mailto:"+EMAIL+"?subject="+encodeURIComponent(ms.getAttribute("data-wa-title")||"Project Inquiry")+"&body="+encodeURIComponent(collectLines(ms));
  });
  render();
}

/* year */
$$("[data-year]").forEach(function(el){ el.textContent=new Date().getFullYear(); });
})();
