(function(){
var APP=(document.currentScript&&document.currentScript.dataset.app)||'app',K='notes:'+APP,N={};
try{N=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
function save(){try{localStorage.setItem(K,JSON.stringify(N))}catch(e){}}
function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function lid(){var h=location.hash.slice(1),m=h.match(/^t-q-(.+)$/)||h.match(/^(?:l|r)-(.+)$/);return m?m[1]:null}
function ttl(){var h=document.querySelector('article h1')||document.querySelector('#app h1');return h?h.textContent.trim():''}
var css=document.createElement('style');css.textContent=
"#nbk{position:fixed;left:max(14px,env(safe-area-inset-left));bottom:calc(16px + env(safe-area-inset-bottom));z-index:99;padding:12px 18px;border-radius:26px;background:#f6efe2;color:#1f1a16;border:1px solid #d9b26f;font:600 16px -apple-system,'Segoe UI',sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.28)}"+
"#nbk i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#a8412b;margin-left:6px;vertical-align:middle}"+
"#nsh{position:fixed;inset:0;z-index:200;background:#faf6ee;color:#2a2520;overflow:auto;-webkit-overflow-scrolling:touch;font:16px -apple-system,'Segoe UI',sans-serif;padding:calc(12px + env(safe-area-inset-top)) 16px calc(24px + env(safe-area-inset-bottom))}"+
"#nsh .w{max-width:680px;margin:0 auto}#nsh h2{font:700 22px Georgia,serif;color:#7a2e1d;margin:6px 0 4px}#nsh .sub{color:#6b6158;font-size:14px;margin:0 0 12px}"+
"#nsh textarea{width:100%;box-sizing:border-box;min-height:42vh;font:16px/1.5 -apple-system,'Segoe UI',sans-serif;padding:12px;border:1px solid #d9c9aa;border-radius:12px;background:#fff;color:#2a2520}"+
"#nsh .row{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}#nsh button,#nsh a.b{padding:10px 14px;border-radius:20px;border:1px solid #d9c9aa;background:#fff;color:#2a2520;font:600 15px -apple-system,'Segoe UI',sans-serif;text-decoration:none}"+
"#nsh .p{background:#7a2e1d;color:#fff;border-color:#7a2e1d}#nsh .flag{display:flex;align-items:center;gap:10px;padding:12px;border-radius:12px;background:#fbeeea;border:1px solid #e9c3b8;margin-top:10px;font-weight:600}"+
"#nsh .flag input{width:22px;height:22px}#nsh .tabs{display:flex;gap:8px;margin:4px 0 12px}#nsh .tabs button.on{background:#1f1a16;color:#fff;border-color:#1f1a16}"+
"#nsh .it{background:#fff;border:1px solid #e4d9c6;border-radius:12px;padding:12px;margin:0 0 10px}#nsh .it b{display:block;margin-bottom:4px}#nsh .it p{margin:0 0 8px;color:#4a423a;white-space:pre-wrap;font-size:15px}"+
"#nsh .tag{display:inline-block;font-size:12px;font-weight:700;color:#fff;background:#a8412b;border-radius:10px;padding:1px 8px;margin-left:6px}#nsh .sv{font-size:13px;color:#2f6b3a;min-height:18px}"+
".am{unicode-bidi:isolate;direction:rtl;font-family:Amiri,'Amiri Quran',serif;font-size:1.35em;line-height:1;padding:0 .1em}.exctl #exfs{font-weight:700}.exvw:fullscreen{background:#000;display:flex;align-items:center;justify-content:center}.exvw:fullscreen video{width:100%;height:100%;object-fit:contain}";
document.head.appendChild(css);
var nb=document.createElement('button');nb.id='nbk';nb.type='button';document.body.appendChild(nb);
function upd(){var id=lid();nb.innerHTML=id?'&#9998; Notes'+(N[id]&&(N[id].t||N[id].s)?'<i></i>':''):'&#9998; My notes'}
addEventListener('hashchange',function(){close();upd()});upd();
var sh=null;function close(){if(sh){sh.remove();sh=null;document.body.style.overflow=''}}
function open(html){close();sh=document.createElement('div');sh.id='nsh';sh.innerHTML='<div class="w">'+html+'</div>';document.body.appendChild(sh);document.body.style.overflow='hidden';return sh}
nb.onclick=function(){var id=lid();if(id)edit(id);else list('all')};
function edit(id){
  var n=N[id]||{},t=n.ti||ttl();
  var s=open('<h2>Notes</h2><p class="sub">'+esc(t)+'</p><textarea id="nta" placeholder="Write anything: what you learned, what confused you, questions for a teacher, words to remember…">'+esc(n.t)+'</textarea>'+
   '<div class="sv" id="nsv"></div><label class="flag"><input type="checkbox" id="nfl"'+(n.s?' checked':'')+'> I struggle with this. Add it to my weak spots.</label>'+
   '<div class="row"><button class="p" id="ndn">Done</button><button id="nal">All my notes</button><button id="nwk">My weak spots</button></div>');
  var ta=s.querySelector('#nta'),fl=s.querySelector('#nfl'),sv=s.querySelector('#nsv'),tm=null;
  function put(){var x=ta.value.replace(/\s+$/,'');if(!x&&!fl.checked){delete N[id]}else{N[id]={t:x,s:fl.checked,ti:t,at:Date.now()}}save();sv.textContent='Saved';clearTimeout(tm);tm=setTimeout(function(){sv.textContent=''},1200);upd()}
  ta.oninput=put;fl.onchange=put;
  s.querySelector('#ndn').onclick=function(){put();close()};
  s.querySelector('#nal').onclick=function(){put();list('all')};
  s.querySelector('#nwk').onclick=function(){put();list('weak')};
}
function list(tab){
  var ids=Object.keys(N).sort(function(a,b){return (N[b].at||0)-(N[a].at||0)});
  var weak=ids.filter(function(i){return N[i].s});
  var body='';
  if(tab==='weak'){
    body='<p class="sub">Lessons you marked as hard. Re-read them, quiz yourself, and clear the mark when it sticks.</p>'+
     '<div class="row"><a class="b p" href="#t-miss">Practise my wrong answers</a><a class="b" href="#mistakes">See my mistakes</a><a class="b" href="#practice">Daily practice</a></div>'+
     (weak.length?weak.map(function(i){var n=N[i];return '<div class="it"><b>'+esc(n.ti||i)+'<span class="tag">weak spot</span></b>'+(n.t?'<p>'+esc(n.t.slice(0,240))+(n.t.length>240?'…':'')+'</p>':'')+
       '<div class="row"><a class="b p" href="#r-'+esc(i)+'">Re-read</a><a class="b" href="#t-q-'+esc(i)+'">Quiz me</a><button data-ed="'+esc(i)+'">Notes</button><button data-un="'+esc(i)+'">I\'ve got it now</button></div></div>'}).join(''):'<p>No weak spots yet. In any lesson, tap Notes and tick "I struggle with this".</p>');
  }else{
    body=(ids.length?ids.map(function(i){var n=N[i];return '<div class="it"><b>'+esc(n.ti||i)+(n.s?'<span class="tag">weak spot</span>':'')+'</b>'+(n.t?'<p>'+esc(n.t)+'</p>':'')+
       '<div class="row"><a class="b" href="#r-'+esc(i)+'">Open lesson</a><button data-ed="'+esc(i)+'">Edit</button></div></div>'}).join(''):'<p>No notes yet. Open any lesson and tap Notes.</p>')+
     (ids.length?'<div class="row"><button id="nsh2">Share or copy all notes</button></div>':'');
  }
  var s=open('<div class="row" style="justify-content:space-between;margin-top:0"><h2>'+(tab==='weak'?'My weak spots':'My notes')+'</h2><button class="p" id="ncl">Close</button></div>'+
    '<div class="tabs"><button id="nt1"'+(tab!=='weak'?' class="on"':'')+'>All notes ('+ids.length+')</button><button id="nt2"'+(tab==='weak'?' class="on"':'')+'>Weak spots ('+weak.length+')</button></div>'+body);
  s.querySelector('#ncl').onclick=close;s.querySelector('#nt1').onclick=function(){list('all')};s.querySelector('#nt2').onclick=function(){list('weak')};
  [].forEach.call(s.querySelectorAll('[data-ed]'),function(b){b.onclick=function(){edit(b.dataset.ed)}});
  [].forEach.call(s.querySelectorAll('[data-un]'),function(b){b.onclick=function(){var n=N[b.dataset.un];if(n){n.s=false;if(!n.t)delete N[b.dataset.un];save();upd()}list('weak')}});
  [].forEach.call(s.querySelectorAll('a.b'),function(a){a.addEventListener('click',close)});
  var ex=s.querySelector('#nsh2');if(ex)ex.onclick=function(){var txt=ids.map(function(i){var n=N[i];return '# '+(n.ti||i)+(n.s?' (weak spot)':'')+'\n'+(n.t||'')}).join('\n\n');
    if(navigator.share){navigator.share({title:'My notes',text:txt}).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(txt).then(function(){ex.textContent='Copied'})}};
}

// Arabic inside an English line (word meanings, notes): own direction box, larger so harakat are readable
var AR=/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+(?:[\s\u060C]+[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+)*/g;
var SKIP='.a,.am,.imx,.ay,.ar,.ara,.art,[dir=rtl],textarea,input,script,style,button';
function wrapAr(root){if(!root||!root.querySelectorAll)return;var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),list=[],n;
  while(n=w.nextNode()){var t=n.nodeValue;if(!/[A-Za-z]/.test(t)||!/[\u0600-\u06FF]/.test(t))continue;var pe=n.parentElement;if(!pe||pe.closest(SKIP))continue;list.push(n)}
  list.forEach(function(n){var t=n.nodeValue,f=document.createDocumentFragment(),last=0;t.replace(AR,function(m,i){if(i>last)f.appendChild(document.createTextNode(t.slice(last,i)));
    var sp=document.createElement('span');sp.className='am';sp.textContent=m;f.appendChild(sp);last=i+m.length;return m});
    if(last<t.length)f.appendChild(document.createTextNode(t.slice(last)));n.parentNode.replaceChild(f,n)})}
var wt=null;new MutationObserver(function(){clearTimeout(wt);wt=setTimeout(function(){wrapAr(document.getElementById('app')||document.body)},60)}).observe(document.getElementById('app')||document.body,{childList:true,subtree:true,characterData:true});
setTimeout(function(){wrapAr(document.getElementById('app')||document.body)},300);
// full-screen button for teacher videos
function fsBtn(){var v=document.getElementById('exv'),c=document.querySelector('.exctl');if(!v||!c||document.getElementById('exfs'))return;
  var b=document.createElement('button');b.id='exfs';b.className='ghost';b.type='button';b.textContent='\u26F6 Full screen';b.title='Full screen';
  b.onclick=function(){if(v.webkitEnterFullscreen){try{v.webkitEnterFullscreen();return}catch(e){}}var w=v.closest('.exvw')||v;(w.requestFullscreen||w.webkitRequestFullscreen||function(){}).call(w)};
  c.appendChild(b);v.addEventListener('dblclick',function(){b.onclick()});v.addEventListener('pause',function(){setTimeout(function(){var q=document.getElementById('exq');if(!q||q.hidden)return;try{if(v.webkitDisplayingFullscreen&&v.webkitExitFullscreen)v.webkitExitFullscreen()}catch(e){}var fe=document.fullscreenElement||document.webkitFullscreenElement;if(fe)(document.exitFullscreen||document.webkitExitFullscreen).call(document);setTimeout(function(){q.scrollIntoView({block:'start',behavior:'smooth'})},300)},80)})}
new MutationObserver(fsBtn).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});fsBtn();

// "Ibn Kathir on this verse" link under every quoted verse
var TFCSS=document.createElement('style');TFCSS.textContent='a.tfk{display:inline-block;margin:.45em 0 0;font:600 .86em/1.3 Inter,system-ui,sans-serif;color:#0f766e;text-decoration:none;border:1px solid #99d5cc;border-radius:999px;padding:.32em .8em;background:#f0fbf9}a.tfk:active{background:#d5f3ee}';document.head.appendChild(TFCSS);
function tafLinks(){var root=document.getElementById('app')||document.body;
  root.querySelectorAll('blockquote').forEach(function(bq){if(bq.dataset.tf||!bq.querySelector('.ay'))return;bq.dataset.tf='1';
    var c=bq.querySelector('cite');if(!c)return;var m=c.textContent.match(/(\d{1,3})\s*:\s*(\d{1,3})/);if(!m)return;var su=+m[1],ay=+m[2];if(su<1||su>114||ay<1)return;
    var a=document.createElement('a');a.className='tfk';a.href=(APP==='quran'?'':'../quran/')+'#tf-'+su+'-'+ay;a.textContent='Ibn Kathir on '+su+':'+ay+' \u2192';
    var host=c.parentElement||bq;host.appendChild(document.createElement('br'));host.appendChild(a)})}
var tft=null;new MutationObserver(function(){clearTimeout(tft);tft=setTimeout(tafLinks,80)}).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});setTimeout(tafLinks,300);
// Reading progress bar in lessons + "continue where you left off"
var RK='rp:'+APP,RP={pos:{},last:null};try{RP=JSON.parse(localStorage.getItem(RK)||'')||RP}catch(e){}RP.pos=RP.pos||{};
function rpSave(){try{localStorage.setItem(RK,JSON.stringify(RP))}catch(e){}}
var RCSS=document.createElement('style');RCSS.textContent=
'#rpb{position:fixed;top:0;left:0;right:0;height:6px;z-index:150;background:rgba(0,0,0,.07);pointer-events:none}'+
'#rpb span{display:block;height:100%;width:0;background:linear-gradient(90deg,#c08a2e,#a8412b);transition:width .12s}'+
'#rpp{position:fixed;top:10px;right:10px;z-index:150;font:600 12px -apple-system,"Segoe UI",sans-serif;color:#5b5047;background:rgba(250,246,238,.92);border:1px solid #e2d3b6;padding:2px 8px;border-radius:10px;pointer-events:none}'+
'#rpgo{position:fixed;left:50%;transform:translateX(-50%);white-space:nowrap;bottom:calc(76px + env(safe-area-inset-bottom));z-index:99;padding:12px 16px;border-radius:26px;background:#7a2e1d;color:#fff;border:0;font:600 15px -apple-system,"Segoe UI",sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.28)}'+
'.rpcard{display:block;margin:14px 0 6px;padding:14px 16px;border-radius:14px;background:#fff8ea;border:1px solid #d9b26f;color:#2a2520;text-decoration:none;font:16px -apple-system,"Segoe UI",sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.08)}'+
'.rpcard small{display:block;color:#7a2e1d;font-weight:700;letter-spacing:.03em;text-transform:uppercase;font-size:12px}'+
'.rpcard b{display:block;margin:4px 0 8px;font:700 18px Georgia,serif;color:#2a2520}'+
'.rpcard i,.rpall i{display:block;height:8px;border-radius:4px;background:#eadfca;overflow:hidden}.rpcard i span,.rpall i span{display:block;height:100%;background:linear-gradient(90deg,#c08a2e,#a8412b)}'+
'.rpcard em{display:block;margin-top:6px;font-style:normal;color:#6b6158;font-size:14px}'+
'.rpall{margin:10px 0 4px;font:600 14px -apple-system,"Segoe UI",sans-serif}.rpall i{height:10px;margin-top:5px;background:rgba(255,255,255,.35)}';
document.head.appendChild(RCSS);
function rpId(){var m=location.hash.slice(1).match(/^l-(.+)$/);return m?m[1]:null}
function rpFrac(){var h=document.documentElement.scrollHeight-innerHeight;return h>40?Math.min(1,Math.max(0,scrollY/h)):1}
var rpCur=null,rpT=null;
function rpTick(){var id=rpId();var bar=document.getElementById('rpb');
  if(!id){if(bar)bar.remove();var p0=document.getElementById('rpp');if(p0)p0.remove();return}
  if(!bar){bar=document.createElement('div');bar.id='rpb';bar.innerHTML='<span></span>';document.body.appendChild(bar);var pp=document.createElement('div');pp.id='rpp';document.body.appendChild(pp)}
  var f=rpFrac(),pc=Math.round(f*100);bar.firstChild.style.width=pc+'%';document.getElementById('rpp').textContent=pc+'% read';
  if(id===rpCur){clearTimeout(rpT);rpT=setTimeout(function(){var g2=Math.max(RP.pos[id]||0,f>=0.97?1:f);RP.pos[id]=g2;RP.last={id:id,t:ttl(),f:g2,at:Date.now()};rpSave()},250)}
  var g=document.getElementById('rpgo');if(g&&f>0.05&&Math.abs(f-(+g.dataset.f))<0.04)g.remove()}
addEventListener('scroll',rpTick,{passive:true});
function rpGo(f,tries){var h=document.documentElement.scrollHeight-innerHeight;if(h>40)scrollTo(0,Math.round(f*h));if(tries>0)setTimeout(function(){rpGo(f,tries-1)},350)}
function rpLesson(){var id=rpId();var old=document.getElementById('rpgo');if(old)old.remove();
  if(!id){rpCur=null;return}
  if(rpCur===id)return;rpCur=id;var f=RP.pos[id]||0,auto=false;
  try{var j=JSON.parse(localStorage.getItem(RK+':go')||'null');if(j&&j.id===id&&Date.now()-j.at<15000)auto=true;localStorage.removeItem(RK+':go')}catch(e){}
  var RZ=window.RZ,pl=RZ&&RZ.pct(id);if(pl!=null&&pl>0.03)f=Math.min(f,pl);
  if(RZ&&RZ.here(id)){/* already back at the exact paragraph */}else if((RP.pos[id]||0)<0.97&&f>0.03){if(auto){if(!(RZ&&RZ.go(id)))rpGo(f,3)}else{var b=document.createElement('button');b.id='rpgo';b.dataset.f=f;b.textContent='\u2193 Continue where you left off \u00b7 '+Math.round(f*100)+'%';b.onclick=function(){if(!(RZ&&RZ.go(id)))rpGo(f,2);b.remove()};document.body.appendChild(b);setTimeout(function(){if(b.parentNode)b.remove()},20000)}}
  RP.last={id:id,t:ttl(),f:RP.pos[id]||0,at:Date.now()};rpSave();setTimeout(rpTick,50)}
function rpHome(){var app=document.getElementById('app');if(!app||rpId())return;
  var h=location.hash.slice(1);if(h&&!/^lv\d+$/.test(h))return;
  var hdr=app.querySelector('header.top .wrap')||app.querySelector('header .wrap');if(!hdr||hdr.querySelector('.rpall,.rpcard'))return;
  var sub=hdr.querySelector('p.sub'),m=sub&&sub.textContent.match(/(\d+) of (\d+) lessons read/);
  if(m){var d=document.createElement('div');d.className='rpall';var pc=Math.round(100*(+m[1])/Math.max(1,+m[2]));d.innerHTML='Overall progress: '+m[1]+' of '+m[2]+' lessons \u00b7 '+pc+'%<i><span style="width:'+pc+'%"></span></i>';sub.parentNode.insertBefore(d,sub.nextSibling)}
  var L=RP.last;if(L&&L.id&&L.t){var f=RP.pos[L.id]!=null?RP.pos[L.id]:L.f||0;if(f<0.97){var a=document.createElement('a');a.className='rpcard';a.href='#l-'+L.id;var pc2=Math.round(f*100);
    a.innerHTML='<small>Continue where you left off</small><b>'+esc(L.t)+'</b><i><span style="width:'+pc2+'%"></span></i><em>'+pc2+'% read \u00b7 tap to jump back to your place</em>';
    a.onclick=function(){try{localStorage.setItem(RK+':go',JSON.stringify({id:L.id,at:Date.now()}))}catch(e){}};
    var cont=hdr.querySelector('a.btn.cont');if(cont)hdr.insertBefore(a,cont);else hdr.appendChild(a)}}}
var rpM=null;new MutationObserver(function(){clearTimeout(rpM);rpM=setTimeout(function(){rpLesson();rpHome();rpTick()},90)}).observe(document.getElementById('app')||document.body,{childList:true});
addEventListener('hashchange',function(){if(!rpId())rpCur=null});
addEventListener('pagehide',function(){var id=rpId();if(id&&id===rpCur){RP.pos[id]=Math.max(RP.pos[id]||0,rpFrac());rpSave()}});
})();
