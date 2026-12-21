// Saved place: reopens each app at the exact lesson paragraph, question and half-written answer.
// It never edits the learner's progress. It keeps its own keys (rz:<app>...) and works like this:
//  - Reading: the paragraph at the top of the screen (its text, and how far into it), so a change of text size still lands right.
//  - Quizzes: the random seed, a copy of the progress from when the quiz opened, and each tap. On reopening, the taps are
//    played back against that copy with saving switched off, then the real saved progress is put back. Nothing counts twice.
//  - If a tap no longer fits (the quiz changed in an update), the quiz or lesson opens from its start and progress stays as it is.
//  - Text boxes: what was typed, per screen.
(function(){
var me=document.currentScript,APP=me.dataset.app,NAME=me.dataset.name||APP,PK=me.dataset.key,V=1;
var K='rz:'+APP,KB=K+':b',KP=K+':p',KPB=K+':pb',KA=K+':a',KD=K+':d',KL='rz:last',KU=K+':u';
var OD=Date,OR=Math.random,OSet=Storage.prototype.setItem,C=null,cur=null,playing=false,settling=0,outFn=null,app=null,pending=null,lastHash=null,here=null,busy=0;
// ---- storage: ours can never block the real progress from saving ----
function put(k,v){try{OSet.call(localStorage,k,typeof v==='string'?v:JSON.stringify(v));return true}catch(e){try{[KB,KPB,KP].forEach(function(x){localStorage.removeItem(x)})}catch(e2){}return false}}
function get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function del(k){try{localStorage.removeItem(k)}catch(e){}}
Storage.prototype.setItem=function(k,v){if(playing&&this===window.localStorage)return;return OSet.call(this,k,v)};
// ---- repeatable shuffles ----
var rs=0;function rnd(){rs=(rs+0x6D2B79F5)|0;var t=Math.imul(rs^rs>>>15,1|rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
function seed(n){if(!cur)return;rs=(cur.seed^Math.imul(n+2,2654435761))|0;Math.random=rnd}
// ---- clock during playback ----
var now=0;function FD(){var a=[].slice.call(arguments);if(!(this instanceof FD))return new OD(now).toString();return a.length?new(Function.prototype.bind.apply(OD,[null].concat(a)))():new OD(now)}
FD.prototype=OD.prototype;FD.now=function(){return now};FD.parse=OD.parse;FD.UTC=OD.UTC;
// ---- which screens are quizzes ----
var QUIZ=/^(t-.+|practice|drill-.+|mq(-\d+)?|words|gym(-l-.+)?|ctx-go|bare|mg(-l-.+)?|ab(-.+)?|po-.+|ls-.+)$/,HUB=/^(words|gym|mg|ab)$/;
function quiz(h){return QUIZ.test(h)||(/^l-/.test(h)&&C&&C.steps(h.slice(2)))}
var SKIP='.rzbar *,.exctl *,#exbig,#exq *,.pplay,.tplay,#pall,#wsay,#csay,#gsy,#gpl,#bsay,#bmean,#psay,#aymic,#saymic,#saygo,#saycl,#saynx,#sayk';
function norm(s){return String(s||'').replace(/\s+/g,' ').trim()}
function plain(el){var c=el.cloneNode(true);c.querySelectorAll('.gm,.gbox,a,.rzbar').forEach(function(x){x.remove()});c.querySelectorAll('.imx').forEach(function(x){x.textContent=x.getAttribute('data-en')});return norm(c.textContent)}
function hash(s){var h=5381;for(var i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))|0;return h}
function sig(){var o='';['.crumb','h2','.cue','.pot','.wbig','.mgar','.mqa','.scard','.st1'].forEach(function(q){var e=app.querySelector(q);o+='|'+(e?plain(e).slice(0,300):'')});return hash(o)}
function kid(el){if(el.id&&app.querySelectorAll('#'+CSS.escape(el.id)).length===1)return{i:el.id};
  var k=key(el),all=[].filter.call(app.querySelectorAll(el.tagName),function(x){return key(x)===k});return{g:el.tagName,k:k,n:all.indexOf(el)}}
function key(el){return norm(JSON.stringify(el.dataset))+'|'+norm(el.textContent).slice(0,80)}
function find(e){var x;if(e.i){x=app.querySelector('#'+CSS.escape(e.i))}else{x=[].filter.call(app.querySelectorAll(e.g),function(y){return key(y)===e.k})[e.n]}return x&&!x.disabled?x:null}
// ---- keeping the record ----
function title(h){var m=h.match(/^[lr]-(.+)$/),c=app.querySelector('nav.bar .crumb'),t='',d='';
  if(m&&C.title(m[1])){t=C.title(m[1]);if(!quiz(h)){d=Math.round(frac()*100)+'% down the page'}else{var s=app.querySelector('.sprog span');d=s?Math.round(parseFloat(s.style.width)||0)+'% through':''}}
  else if(h&&!/^lv\d+$/.test(h)){t=c?norm(c.textContent):'';var q=t.match(/(\d+)\s*\/\s*(\d+)/);if(q&&quiz(h)){d='question '+q[1]+' of '+q[2];t=norm(t.replace(q[0],'').replace(/·\s*(·|$)/g,'$1').replace(/·\s*$/,''))||NAME}if(!t){var hh=app.querySelector('h1');t=hh?norm(hh.textContent):''}}
  return{t:t.slice(0,110),d:d}}
function frac(){var h=document.documentElement.scrollHeight-innerHeight;return h>40?Math.min(1,Math.max(0,scrollY/h)):1}
function over(){if(app.querySelector('.big,#re,#mgag,#rm,.saybig'))return true;var h=app.querySelector('h1,h2');return!!(h&&/^(Done|Session done|All caught up|\d+ of \d+)$/.test(norm(h.textContent)))}
function mid(){return!!(cur&&quiz(cur.h)&&cur.log.length&&!over()&&!(HUB.test(cur.h)&&app.querySelector('article h1')))}
// Only the page in use may save the place. A copy that is closing, or open in another tab, has older taps: its late timers
// must not write over the newer place. Opening a screen, tapping or typing takes over.
var ME=OD.now()+'-'+Math.floor(OR()*1e9);
function own(){var k=get(K);return!k||!k.w||k.w===ME}
function claim(){cur.w=ME;put(K,cur)}
function store(){if(!cur||playing||!own())return;cur.w=ME;cur.at=OD.now();var l=title(cur.h);cur.t=l.t;cur.d=l.d;put(K,cur);put(KL,{a:APP,n:NAME,t:l.t,d:l.d,at:cur.at})}
function log(e){if(!cur||playing||cur.stop||!quiz(cur.h))return;if(cur.log.length>1500){cur.stop=1;return}
  e.t=OD.now();e.q=sig();cur.log.push(e);seed(cur.log.length);claim();busy++;setTimeout(function(){busy--;after()},0);setTimeout(after,500)}
// hide: the one full save made at the moment the page is hidden. After that a hidden page never saves on a timer, because it
// may already be closing, and does not reliably see what a newer copy has saved.
function after(hide){if(!cur||playing||(busy&&!hide)||(document.hidden&&hide!==1)||!own())return;if(cur.log&&!busy)cur.sn=cur.log.length;cur.sg=sig();cur.mid=mid()?1:0;if(quiz(cur.h)){var raw=localStorage.getItem(PK)||'',mem=JSON.stringify(C.get());if(mem!==raw)put(KU,{id:cur.id,n:cur.log.length,r:hash(raw),s:mem});else del(KU)}store()}
document.addEventListener('click',function(ev){if(playing||!app||!cur||!quiz(cur.h))return;var el=ev.target.closest&&ev.target.closest('button,summary,.pw');
  if(!el||!app.contains(el)||el.disabled||el.matches(SKIP)||el.closest('a[href]'))return;
  if(el.id==='mgsp'){cur.stop=1;return} // the 60-second sprint is a race: it starts again from the gym
  if(el.id==='re'){begin(cur.h);setTimeout(after,0);setTimeout(after,500);return} // "Retake" is a new quiz
  log(Object.assign({c:1},kid(el)))},true);
function noteInput(el){var last=cur.log[cur.log.length-1],k=kid(el),v=el.type==='checkbox'?el.checked:el.value;
  if(last&&last.v!==undefined&&last.i===k.i&&last.k===k.k){last.v=v;last.t=OD.now();claim()}else log(Object.assign({v:v},k));el._rzv=v}
function field(el){return el&&el.matches&&el.matches('textarea,input,select')&&app&&app.contains(el)&&el.type!=='password'&&!el.readOnly&&!el.matches(SKIP)}
document.addEventListener('input',function(ev){if(playing||!cur||!field(ev.target)||ev.target.type==='checkbox'||ev.target.tagName==='SELECT')return;quiz(cur.h)?noteInput(ev.target):drafts()},true);
document.addEventListener('change',function(ev){var e=ev.target;if(playing||!cur||!field(e)||!quiz(cur.h)||!(e.type==='checkbox'||e.tagName==='SELECT'))return;noteInput(e)},true);
// ---- half-written text on every other screen ----
function dk(h){return h.replace(/^r-/,'l-')}
function boxes(){return[].filter.call(app.querySelectorAll('textarea,input:not([type]),input[type=text],input[type=search]'),function(e){return field(e)&&e.id})}
function drafts(){if(!cur||playing)return;var h=dk(cur.h),D=null;boxes().forEach(function(e){if(e._rz0===undefined){e._rz0=e.defaultValue;return ck()}ck();function ck(){if(e.value===(e._rzv===undefined?e._rz0:e._rzv))return;D=D||get(KD)||{};D[h]=D[h]||{f:{}};D[h].at=OD.now();e._rzv=e.value;if(norm(e.value))D[h].f[e.id]=e.value;else delete D[h].f[e.id];if(!Object.keys(D[h].f).length)delete D[h]}});
  if(D){var ks=Object.keys(D).sort(function(a,b){return D[b].at-D[a].at});ks.slice(40).forEach(function(k){delete D[k]});put(KD,D)}}
function fill(h){var D=(get(KD)||{})[dk(h)],n=0;if(!D||!D.f)return;(function go(){if(!cur||cur.h!==h)return;Object.keys(D.f).forEach(function(id){var e=app.querySelector('#'+CSS.escape(id));if(!e||e._rzf)return;e._rzf=1;if(typeof D.f[id]!=='string'||(document.activeElement===e&&e._rzv!==undefined))return;e._rz0=e.value;e._rzv=D.f[id];if(e.value!==D.f[id]){e.value=D.f[id];e.dispatchEvent(new Event('input',{bubbles:false}))}});if(++n<40)setTimeout(go,100)})()}
setInterval(function(){if(!cur||playing||document.hidden||!app)return;if(quiz(cur.h))boxes().forEach(function(e){if(e.tagName==='TEXTAREA'&&e.value!==(e._rzv===undefined?e.defaultValue:e._rzv))noteInput(e)});else drafts()},1500);
// ---- the paragraph being read ----
var BL='h1,h2,h3,h4,p,li,tr,td,dd,blockquote,.ay,.card,.opt,.mgo button,.pl,.gbox,.miss,a.poc,a.lsc',TOP=70;
function fp(el){return plain(el).slice(0,90)}
function anchor(){var a=app.querySelectorAll(BL);for(var i=0;i<a.length;i++){var r=a[i].getBoundingClientRect();if(!r.height||r.bottom<=TOP+2)continue;
  // go down to the exact line inside a box, row or list item
  for(var j=i+1;j<a.length&&a[i].contains(a[j]);j++){var q=a[j].getBoundingClientRect();if(q.height&&q.top<=TOP&&q.bottom>TOP+2){i=j;r=q}}
  return{n:i,x:fp(a[i]),r:r.top<TOP?+((TOP-r.top)/r.height).toFixed(4):0,p:r.top<TOP?0:Math.round(r.top-TOP),y:Math.round(scrollY),f:+frac().toFixed(4)}}return{n:-1,y:Math.round(scrollY),f:+frac().toFixed(4)}}
function locate(A){if(!A||typeof A.n!=='number')return null;if(A.y<8)return 0;var a=app.querySelectorAll(BL),b=null,bd=1e9;for(var i=0;i<a.length;i++)if(fp(a[i])===A.x&&Math.abs(i-A.n)<bd){b=a[i];bd=Math.abs(i-A.n)}
  if(!b)return Math.round((A.f||0)*Math.max(0,document.documentElement.scrollHeight-innerHeight));var r=b.getBoundingClientRect();return Math.max(0,Math.round(scrollY+r.top-TOP+(A.r||0)*r.height-(A.p||0)))}
function settle(A,done){var id=++settling,stop=false;function off(){stop=true}['touchstart','wheel','pointerdown','keydown'].forEach(function(e){addEventListener(e,off,{once:true,passive:true,capture:true})});
  var T=[0,80,250,600,1200,2000],ok=false;(function go(i){if(id!==settling)return;if(stop||i>=T.length){settling=0;if(done)done(ok);place();return}var y=locate(A);if(y!==null){ok=true;scrollTo({top:y,left:0,behavior:'instant'})}setTimeout(function(){go(i+1)},(T[i+1]||T[i])-T[i])})(0);return true}
var st=0;function place(hide){if(!cur||playing||settling||!app||(document.hidden&&hide!==1))return;cur.y=anchor();var m=cur.h.match(/^[lr]-(.+)$/);if(m&&!quiz(cur.h)){var P=get(KA)||{};P[m[1]]=Object.assign({at:OD.now()},cur.y);var ks=Object.keys(P);if(ks.length>120)ks.sort(function(a,b){return P[a].at-P[b].at}).slice(0,ks.length-120).forEach(function(k){delete P[k]});put(KA,P)}store()}
addEventListener('scroll',function(){if(st||playing)return;st=setTimeout(function(){st=0;place()},250)},{passive:true});
function flush(){if(!cur||playing||!app)return;if(!quiz(cur.h))drafts();if(quiz(cur.h))after(1);if(!settling)place(1);else store()}
addEventListener('pagehide',flush);document.addEventListener('visibilitychange',function(){if(document.hidden)flush();else if(cur&&!playing){if(own())after();else location.reload()}}); // another copy was used since: load its newer place and progress
// teacher videos: the second it had reached
var vt=0;document.addEventListener('timeupdate',function(e){if(playing||!cur||!e.target||e.target.id!=='exv'||OD.now()-vt<2000)return;vt=OD.now();if(!e.target._rzs||e.target.currentTime>1){cur.vt=e.target.currentTime;if(own())put(K,cur)}},true);
function video(t){var v=app.querySelector('#exv');if(!v||!(t>1))return;v._rzs=1;var f=function(){try{v.currentTime=t}catch(e){}};v.readyState>0?f():v.addEventListener('loadedmetadata',f,{once:true})}
// ---- starting, leaving and coming back ----
function begin(h){cur={v:V,id:OD.now()+'-'+Math.floor(OR()*1e9),h:h,seed:(OR()*4294967296)|0,t0:OD.now(),log:[],at:OD.now()};seed(-1);if(quiz(h))put(KB,{id:cur.id,s:JSON.stringify(C.get())});else del(KB);claim()}
function fresh(h,msg){begin(h);C.route();setTimeout(function(){after();if(msg)bar(msg)},0);setTimeout(after,500);fill(h);if(h&&!/^lv\d+$/.test(h)&&get(KP))hint(h);home()}
function park(){if(!cur||!mid())return;var b=get(KB);if(!b||b.id!==cur.id)return;var l=title(cur.h);cur.t=l.t;cur.d=l.d;if(!put(KPB,b)||!put(KP,cur))return;}
function paused(){var p=get(KP),b=get(KPB);return p&&b&&p.v===V&&p.id===b.id&&typeof p.h==='string'&&Array.isArray(p.log)?p:null}
function sync(a,b){if(Array.isArray(a)&&Array.isArray(b)){a.length=b.length;for(var i=0;i<b.length;i++)a[i]=both(a[i],b[i]);return a}Object.keys(a).forEach(function(k){if(!(k in b))delete a[k]});Object.keys(b).forEach(function(k){a[k]=both(a[k],b[k])});return a}
function both(a,b){return a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)?sync(a,b):b}
function tick(){return new Promise(function(r){var c=new MessageChannel();c.port1.onmessage=function(){r()};c.port2.postMessage(0)})}
function until(f,ms){return new Promise(function(r){var t=performance.now();(function go(){var x=f();if(x)return r(x);if(performance.now()-t>ms)return r(null);setTimeout(go,8)})()})}
// play a saved quiz back to the same screen; false if it no longer fits
async function play(s,base){var real=localStorage.getItem(PK),ok=false,SY=window.speechSynthesis,sp=SY&&SY.speak;cur=s;playing=true;document.documentElement.classList.add('rzing');
  try{if(SY)SY.speak=function(){}}catch(e){}
  try{now=s.t0;window.Date=FD;C.set(JSON.parse(base));seed(-1);app.innerHTML='';C.route(); // the old screen must go first: its buttons still hold today's lists
    
    var i=0;for(;i<s.log.length;i++){var e=s.log[i];
      if(e.o){if(!await until(function(){return outFn&&(e.q===undefined||sig()===e.q)},i?3000:9000))break;now=e.t;seed(i+1);var f=outFn;outFn=null;f()}
      else{var el=await until(function(){var x=find(e);return x&&(e.q===undefined||sig()===e.q)?x:null},i?3000:9000);if(!el)break;now=e.t;seed(i+1);
        if(e.v!==undefined){if(el.type==='checkbox')el.checked=e.v;else el.value=e.v;el._rzv=e.v;el.dispatchEvent(new Event(el.type==='checkbox'||el.tagName==='SELECT'?'change':'input',{bubbles:true}))}else el.click()}
      await tick()}
    ok=i===s.log.length;if(ok&&s.sn===s.log.length&&s.sg!==undefined)ok=!!await until(function(){return sig()===s.sg},s.log.length?4000:9000)}
  catch(e){ok=false}
  window.Date=OD;try{if(SY){delete SY.speak;if(SY.speak!==sp)SY.speak=sp}}catch(e){}
  var R,U=get(KU);try{R=U&&U.id===s.id&&U.n===s.log.length&&U.r===hash(real||'')?JSON.parse(U.s):JSON.parse(real||'null')}catch(e){R=null}sync(C.get(),R?Object.assign({read:{},best:{},miss:{},last:''},R):JSON.parse(base));
  playing=false;document.documentElement.classList.remove('rzing');return ok}
async function back(s,b){var h=s.h,okb=b&&b.id===s.id&&typeof b.s==='string';
  if(quiz(h)&&okb)put(KB,b);s.w=ME;put(K,s);
  if(!quiz(h)){cur=s;cur.log=[];seed(-1);C.route();fill(h);var m=h.match(/^[lr]-(.+)$/);here=m?m[1]:null;if(s.y&&s.y.y>8)settle(s.y);home();return}
  if(!okb||!Array.isArray(s.log))return fresh(h);
  var y=s.y,t=s.vt;if(await play(s,b.s)){put(KB,b);after();if(y)settle(y);video(t);if(s.log.length)bar('Back to where you left off.',1);home()}
  else{outFn=null;tell();fresh(h,s.log.length?'This part has changed since you left, so it starts from the beginning. Your progress and scores are safe.':'')}}
function valid(s){return s&&s.v===V&&typeof s.h==='string'&&typeof s.seed==='number'&&typeof s.t0==='number'&&Array.isArray(s.log)}
// the other scripts on the page (buttons, notes, timers) listen for a change of screen; ours ignores this one
var quiet=false;function tell(){quiet=true;try{dispatchEvent(new HashChangeEvent('hashchange'))}finally{quiet=false}}
var RZ=window.RZ={
  init:function(c){C=c;app=document.getElementById('app')},
  boot:function(){var h=location.hash.slice(1),s=get(K);lastHash=h;if(!valid(s))s=null;
    if(!h&&s&&s.h&&!/^lv\d+$/.test(s.h)){h=s.h;try{history.pushState(null,'','#'+h)}catch(e){location.replace('#'+h)}lastHash=h;setTimeout(tell,0)}
    if(s&&s.h===h)return back(s,get(KB)).catch(function(){playing=false;window.Date=OD;fresh(h)});fresh(h)},
  nav:function(){if(quiet)return;var h=location.hash.slice(1),same=h===lastHash;lastHash=h;here=null;settling=0;outFn=null;if(playing)return;
    if(pending){var p=pending;pending=null;del(KP);del(KPB);return back(p.s,p.b)}
    park();var q=paused();if(q&&q.h===h&&!same&&!HUB.test(h)){var b=get(KPB);del(KP);del(KPB);return back(q,b)}fresh(h)},
  t:function(fn){outFn=fn;return function(){if(playing)return;if(outFn===fn)outFn=null;log({o:1});fn()}},
  go:function(id){var A=(get(KA)||{})[id];if(!A||A.y<8)return false;return settle(A)},
  pct:function(id){var A=(get(KA)||{})[id];return A&&typeof A.f==='number'?A.f:null},
  here:function(id){return here===id},
  resume:function(){var s=paused();if(!s)return;pending={s:s,b:get(KPB)};if(location.hash.slice(1)===s.h)RZ.nav();else location.hash=s.h},
  sig:function(){return sig()},cur:function(){return cur}};
// ---- what the learner sees ----
var css=document.createElement('style');css.textContent='.rzing #app{visibility:hidden}.rzing body:before{content:"Opening where you left off\\2026";position:fixed;left:0;right:0;top:42vh;text-align:center;font:600 16px -apple-system,"Segoe UI",sans-serif;color:#7a2e1d}'+
 '.rzbar{display:flex;align-items:center;gap:10px;justify-content:space-between;max-width:860px;margin:8px auto;padding:9px 14px;border-radius:12px;background:#fff8ea;border:1px solid #d9b26f;color:#2a2520;font:600 14px/1.4 -apple-system,"Segoe UI",sans-serif}'+
 '.rzbar button{flex:none;min-height:36px;padding:6px 12px;border-radius:18px;border:1px solid #7a2e1d;background:transparent;color:#7a2e1d;font:600 14px -apple-system,"Segoe UI",sans-serif}.rzbar button.p{background:#7a2e1d;color:#fff}';document.head.appendChild(css);
function bar(t,again,act){var o=app.querySelector('.rzbar');if(o)o.remove();var d=document.createElement('div');d.className='rzbar';d.innerHTML='<span></span>';d.firstChild.textContent=t;
  if(again||act){var b=document.createElement('button');b.type='button';b.textContent=act?'Continue':'Start again';if(act)b.className='p';b.onclick=function(){if(act)return act();var h=cur.h;fresh(h);scrollTo(0,0)};d.appendChild(b)}
  var n=app.querySelector('nav.bar');if(n)n.after(d);else app.prepend(d)}
function hint(h){if(!HUB.test(h))return;var n=0;(function go(){var p=paused();if(!p||p.h!==h||!cur||cur.h!==h||cur.log.length)return;if(app.querySelector('article h1'))return bar('You have an unfinished session'+(p.d?', '+p.d:'')+'.',0,RZ.resume);if(++n<40)setTimeout(go,100)})()}
function home(){setTimeout(function(){if(!cur||!/^(lv\d+)?$/.test(cur.h))return;var p=paused(),w=app.querySelector('header.top .wrap')||app.querySelector('header .wrap');if(!p||!w||w.querySelector('.rzcard'))return;
  var a=document.createElement('a');a.className='rpcard rzcard';a.href='#'+p.h;a.innerHTML='<small>Unfinished: continue</small><b></b><em></em>';a.children[1].textContent=p.t||'Your last session';a.children[2].textContent=(p.d?p.d+' · ':'')+'your answers so far are kept';
  a.onclick=function(e){e.preventDefault();RZ.resume()};var c=w.querySelector('.rpcard,a.btn.cont');if(c)w.insertBefore(a,c);else w.appendChild(a)},160)}
// Links to the screen you are already on (such as "← Word gym" during a session) did nothing before: now they open it.
document.addEventListener('click',function(e){if(playing||!app)return;var a=e.target.closest&&e.target.closest('a[href^="#"],#tbk,button[onclick*="location.hash"]');if(!a||a.classList.contains('rzcard')||/HashChangeEvent/.test(a.getAttribute('onclick')||''))return;var h0=location.hash;
  if(a.tagName==='A'){if(h0.length>1&&a.getAttribute('href')===h0)RZ.nav();return}
  var c0=cur;setTimeout(function(){var n=app.querySelector('nav.bar a[href^="#"]');if(cur===c0&&location.hash===h0&&h0.length>1&&(a.id!=='tbk'||(n&&n.getAttribute('href')===h0)))RZ.nav()},30)},false);
})();
