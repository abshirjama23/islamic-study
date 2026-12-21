// Mastery gym: every lesson's key terms, proof texts and ideas drilled until they come without thinking.
(function(){
if(typeof D==='undefined'||typeof S==='undefined')return;
var IV=[0,1,2,4,8,16,35,70,120];// days to the next review after reaching each stage
var MAX=7;// stage 7 = automatic
var NAMES=['New','Recognise','Recall','Produce','Fast','Say it from memory','Fast mix','Automatic'];
var css=document.createElement('style');css.textContent=
'.mgo{display:grid;gap:10px;margin:14px 0}.mgo button{text-align:left;font:600 16px/1.4 Inter,sans-serif;padding:13px 15px;border-radius:12px;background:var(--card);color:var(--ink);border:2px solid var(--line)}'+
'.mgo.ar button{font:400 25px/1.7 Amiri,serif;direction:rtl;text-align:right}.mgo button.ok{border-color:var(--ok)}.mgo button.no{border-color:var(--red)}'+
'.mgar{font:400 26px/1.95 Amiri,serif;direction:rtl;text-align:right;margin:6px 0}'+
'.mgt{display:flex;flex-wrap:wrap;gap:8px;direction:rtl;justify-content:center;margin:12px 0}.mgt button{font:400 23px/1.5 Amiri,serif;padding:6px 12px;border-radius:10px;background:var(--card);color:var(--ink);border:2px solid var(--line)}.mgt button:disabled{opacity:.25}'+
'.mga{min-height:60px;border:2px dashed var(--line);border-radius:12px;padding:8px;display:flex;flex-wrap:wrap;gap:8px;direction:rtl;align-items:center}.mga button{font:400 23px/1.5 Amiri,serif;padding:6px 10px;border-radius:10px;background:var(--lap2);color:var(--ink);border:2px solid var(--lap)}'+
'.mga.w{justify-content:center}.mga.w button{border:0;background:none;padding:0 2px;font-size:36px}'+
'.mgtop{display:flex;justify-content:space-between;font:600 13px Inter,sans-serif;color:var(--mute);margin:6px 0}.mgtop b{color:var(--red)}'+
'.mgtime{height:6px;border-radius:3px;background:var(--line);overflow:hidden;margin:4px 0}.mgtime i{display:block;height:100%;width:100%;background:var(--red)}'+
'.mgfb{font:600 16px Inter,sans-serif;margin:12px 0}.mgfb.ok{color:var(--ok)}.mgfb.no{color:var(--red)}'+
'.mgs{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0}.mgs div{border:1px solid var(--line);border-radius:10px;padding:8px 4px;text-align:center;font:600 12px Inter,sans-serif;color:var(--mute)}.mgs b{display:block;font:700 21px Inter,sans-serif;color:var(--ink)}'+
'.mgm{font:14px/1.5 Inter,sans-serif;color:var(--mute)}.mgcard{display:block;margin:12px 0 4px;padding:13px 15px;border-radius:14px;background:var(--lap2);border:1px solid var(--lap);color:var(--ink);text-decoration:none;font:15px/1.45 Inter,sans-serif}.mgcard b{display:block;font:700 17px Inter,sans-serif;color:var(--lapt,var(--lap))}'+
'.mgbar{height:8px;border-radius:4px;background:var(--line);overflow:hidden;margin:6px 0}.mgbar i{display:block;height:100%;background:var(--ok)}';
document.head.appendChild(css);
function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function sh(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function P(a,b){return b?Math.round(100*a/b):0}
function day(){return new Date().toISOString().slice(0,10)}
function sv(){try{save()}catch(e){}}
function xp(n){try{sXP(n)}catch(e){}}
function bare(s){return String(s).replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'')}
function clus(s){return s.match(/[^\u064B-\u065F\u0670\u0653-\u0655\u06D6-\u06ED][\u064B-\u065F\u0670\u0653-\u0655\u06D6-\u06ED]*/g)||[]}
function M(){S.mg=S.mg||{};return S.mg}
// ---- the items: key terms, ideas (quiz questions), proof texts ----
var ITEMS=null;
function items(){if(ITEMS)return ITEMS;var out=[],seenT={};
  flat.forEach(function(id){var l=D.L[id];if(!l)return;
    (l.v||[]).forEach(function(p,n){var k=bare(p[0]).trim();if(!k||seenT[k])return;seenT[k]=1;out.push({key:'v|'+id+'|'+n,t:'v',l:id,x:p[0],e:p[1]})});
    (l.q||[]).forEach(function(q,n){if(q&&q[1]&&q[1].length>1)out.push({key:'q|'+id+'|'+n,t:'q',l:id,q:q[0],o:q[1],c:q[2]})})});
  (D.E||[]).forEach(function(e,n){if(e&&e.a&&e.l&&D.L[e.l]&&e.a.split(/\s+/).length>=3)out.push({key:'e|'+n,t:'e',l:e.l,a:e.a,e:e.e||'',r:e.r||''})});
  var ord={};flat.forEach(function(id,i){ord[id]=i});out.forEach(function(x){x.o2=ord[x.l]||0});
  return ITEMS=out}
function lvOf(it){var m=M()[it.key];return m?m.lv:-1}
function grade(it,ok){var m=M(),o=m[it.key]||{lv:0,d:0},lv=ok?Math.min(MAX,o.lv+1):Math.max(0,o.lv-1);m[it.key]={lv:lv,d:Date.now()+(ok?IV[lv]*864e5-36e5:0)};sv();return lv}
// which kind of question an item gets at its stage
function kindOf(it,lv){
  if(it.t==='v'){var n=clus(bare(it.x)).length;return['mean','term','spell','mean-fast','say','mix','mix','mix'][Math.max(0,lv)]}
  if(it.t==='q')return['mc','mc-fast','explain','mc-fast','explain','mc-fast','explain','mc-fast'][Math.max(0,lv)];
  return['emean','eref','order','gap','recite','eref-fast','recite','eref-fast'][Math.max(0,lv)]}
function resolve(it,k){if(k==='mix')k=sh(['mean-fast','term','spell','say'])[0];if(k==='spell'&&clus(bare(it.x).replace(/\s+/g,'')).length>14)k='term';return k}
function pool(it,n,f){var A=items().filter(function(x){return x.t===it.t&&x.key!==it.key&&(!f||f(x))});var near=A.filter(function(x){return Math.abs(x.o2-it.o2)<=12});return sh(near).concat(sh(A)).filter(function(x,i,a){return a.indexOf(x)===i}).slice(0,n)}
var TT=null;function clock(sec,out){clearTimeout(TT);var b=document.querySelector('.mgtime i');if(!b)return;b.style.transition='none';b.style.width='100%';requestAnimationFrame(function(){requestAnimationFrame(function(){b.style.transition='width '+sec+'s linear';b.style.width='0%'})});TT=setTimeout(out,sec*1000)}
addEventListener('hashchange',function(){clearTimeout(TT)});
// ---- one question; cb(correct) ----
function ask(box,it,kind,cb,timed){var done=false,fast=/-fast$/.test(kind)||timed;kind=kind.replace('-fast','');
  function fin(ok,show){if(done)return;done=true;clearTimeout(TT);var f=document.createElement('div');f.className='mgfb '+(ok?'ok':'no');f.innerHTML=(ok?'✓ Right':'✗ Not yet')+(show?'<div class="mgm" style="margin-top:6px">'+show+'</div>':'');box.appendChild(f);
    var n=document.createElement('div');n.className='next';n.innerHTML='<button id="mgn">Next</button> <a class="btn ghost" href="#r-'+it.l+'">Open the lesson</a>';box.appendChild(n);document.getElementById('mgn').onclick=function(){cb(ok)}}
  var tm=fast?'<div class="mgtime"><i></i></div>':'';
  function mc(cue,main,opts,right,ar,sec){box.innerHTML=tm+'<div class="card"><div class="cue">'+cue+'</div>'+main+'<div class="mgo '+(ar?'ar':'')+'">'+opts.map(function(o,i){return'<button data-n="'+i+'">'+E(o)+'</button>'}).join('')+'</div></div>';
    var bs=box.querySelectorAll('.mgo button');bs.forEach(function(b){b.onclick=function(){if(done)return;var ok=+b.dataset.n===right;b.classList.add(ok?'ok':'no');bs[right].classList.add('ok');fin(ok,ok?'':'Answer: '+E(opts[right]))}});
    if(fast)clock(sec,function(){bs[right].classList.add('ok');fin(false,'Too slow. The goal is to know it instantly. Answer: '+E(opts[right]))})}
  function self(cue,front,back,sec){box.innerHTML=tm+'<div class="card"><div class="cue">'+cue+'</div>'+front+'<div id="mgbk" hidden><hr>'+back+'</div></div><div class="next" id="mgsa"><button id="mgrv">Reveal</button></div>';
    if(fast)clock(sec||20,function(){});
    document.getElementById('mgrv').onclick=function(){clearTimeout(TT);document.getElementById('mgbk').hidden=false;var s=document.getElementById('mgsa');s.innerHTML='<button class="ghost" id="mgno">I missed part of it</button><button id="mgyes">I had all of it</button>';
      document.getElementById('mgyes').onclick=function(){s.remove();fin(true)};document.getElementById('mgno').onclick=function(){s.remove();fin(false)}}}
  function tiles(cue,main,parts,decoy,word,sec){var t=sh(parts.concat(decoy)),pick=[];box.innerHTML=tm+'<div class="card"><div class="cue">'+cue+'</div>'+main+'<div class="mga '+(word?'w':'')+'" id="mga"></div><div class="mgt" id="mgt">'+t.map(function(x,i){return'<button data-n="'+i+'">'+E(x)+'</button>'}).join('')+'</div><div class="next"><button id="mgc">Check</button><button class="ghost" id="mgx">Clear</button></div></div>';
    var A=document.getElementById('mga'),T=document.getElementById('mgt');
    function draw(){A.innerHTML=pick.map(function(n,j){return'<button data-j="'+j+'">'+E(t[n])+'</button>'}).join('');T.querySelectorAll('button').forEach(function(b){b.disabled=pick.indexOf(+b.dataset.n)>=0});A.querySelectorAll('button').forEach(function(b){b.onclick=function(){if(done)return;pick.splice(+b.dataset.j,1);draw()}})}
    function check(){if(done)return;var g=pick.map(function(n){return t[n]});var ok=g.length===parts.length&&g.every(function(x,j){return x===parts[j]});fin(ok,ok?'':'<div class="mgar">'+E(parts.join(word?'':' '))+'</div>')}
    T.querySelectorAll('button').forEach(function(b){b.onclick=function(){if(done)return;pick.push(+b.dataset.n);draw();if(word&&pick.length===parts.length)check()}});
    document.getElementById('mgx').onclick=function(){if(!done){pick=[];draw()}};document.getElementById('mgc').onclick=check;if(fast)clock(sec,function(){fin(false,'<div class="mgar">'+E(parts.join(word?'':' '))+'</div>')})}
  var o,r;
  if(it.t==='v'){
    if(kind==='mean'){o=sh([it].concat(pool(it,3,function(x){return x.e!==it.e})));return mc('What does this term mean?','<div class="mgar" style="text-align:center;font-size:34px">'+E(it.x)+'</div>',o.map(function(x){return x.e}),o.indexOf(it),false,7)}
    if(kind==='term'){o=sh([it].concat(pool(it,3,function(x){return bare(x.x)!==bare(it.x)})));return mc('Which term is this?','<p class="pot" style="font-size:22px">'+E(it.e)+'</p>',o.map(function(x){return x.x}),o.indexOf(it),true,9)}
    if(kind==='spell'){var w=bare(it.x).indexOf(' ')<0;var parts=w?clus(it.x.replace(/\s+/g,'')):it.x.split(/\s+/);var dec=[];pool(it,4).forEach(function(x){(w?clus(x.x.replace(/\s+/g,'')):x.x.split(/\s+/)).forEach(function(c){if(parts.indexOf(c)<0&&dec.indexOf(c)<0)dec.push(c)})});
      return tiles('Spell it from memory: tap the pieces in order','<p class="pot" style="font-size:22px">'+E(it.e)+'</p>',parts,sh(dec).slice(0,3),w,30)}
    return self('Say the Arabic term out loud, then check','<p class="pot" style="font-size:22px">'+E(it.e)+'</p>','<div class="mgar" style="text-align:center;font-size:34px">'+E(it.x)+'</div>',12)}
  if(it.t==='q'){
    if(kind==='mc'){var ix=sh(it.o.map(function(_,i){return i}));return mc('Answer it','<p style="font-weight:600">'+E(it.q)+'</p>',ix.map(function(i){return it.o[i]}),ix.indexOf(it.c),false,15)}
    return self('Answer it out loud first, in your own words. No options this time.','<p style="font-weight:600">'+E(it.q)+'</p>','<p><b>'+E(it.o[it.c])+'</b></p><p class="mgm">Lesson: '+E(D.L[it.l].t)+'</p>',25)}
  // proof texts
  if(kind==='emean'){o=sh([it].concat(pool(it,3,function(x){return x.e&&x.e!==it.e})));if(!it.e)kind='eref';else return mc('What does this text say?','<div class="mgar">'+E(it.a)+'</div>',o.map(function(x){return x.e}),o.indexOf(it),false,15)}
  if(kind==='eref'){o=sh([it].concat(pool(it,3,function(x){return x.r&&x.r!==it.r})));return mc('Where is this from?','<div class="mgar">'+E(it.a)+'</div>',o.map(function(x){return x.r}),o.indexOf(it),false,10)}
  var ws=it.a.split(/\s+/);
  if(kind==='order'){var n=Math.min(7,Math.max(3,Math.ceil(ws.length/3))),sz=Math.ceil(ws.length/n),ch=[];for(var i=0;i<ws.length;i+=sz)ch.push(ws.slice(i,i+sz).join(' '));
    return tiles('Put the text back in order','<p class="mgm">'+E(it.r)+(it.e?' · '+E(it.e):'')+'</p>',ch,[],false,60)}
  if(kind==='gap'){var cand=ws.map(function(x,i){return[bare(x).length,i]}).filter(function(p){return p[0]>=3}).sort(function(a,b){return b[0]-a[0]});var gi=cand.length?cand[Math.floor(Math.random()*Math.min(3,cand.length))][1]:0,right=ws[gi];
    var dec2=[];pool(it,6).forEach(function(x){x.a.split(/\s+/).forEach(function(y){if(bare(y).length>=3&&bare(y)!==bare(right)&&dec2.indexOf(y)<0)dec2.push(y)})});o=sh([right].concat(sh(dec2).slice(0,3)));
    return mc('Which word is missing?','<div class="mgar">'+ws.map(function(x,i){return i===gi?'<span style="border-bottom:3px solid var(--lap);padding:0 20px"> </span>':E(x)}).join(' ')+'</div><p class="mgm">'+E(it.r)+'</p>',o,o.indexOf(right),true,15)}
  return self('Recite it from memory, out loud, then check','<p class="mgm">'+E(it.r)+(it.e?' · '+E(it.e):'')+'</p><div class="mgar">'+E(ws.slice(0,2).join(' '))+' …</div>','<div class="mgar">'+E(it.a)+'</div>',40)}
// ---- screens ----
function readIds(){return flat.filter(function(i){return S.read[i]})}
function due(){var n=Date.now(),m=M();return items().filter(function(x){return m[x.key]&&m[x.key].d<=n})}
function freshList(){var R={},m=M();readIds().forEach(function(i){R[i]=1});var f=items().filter(function(x){return R[x.l]&&!m[x.key]});
  return f.sort(function(a,b){return a.o2-b.o2||('veq'.indexOf(a.t)-'veq'.indexOf(b.t))})}
function stats(){var m=M(),c=[0,0,0,0];Object.keys(m).forEach(function(k){var l=m[k].lv;if(l>=1)c[0]++;if(l>=3)c[1]++;if(l>=5)c[2]++;if(l>=7)c[3]++});return c}
function hub(){var A=items(),d=due(),per=S.mgn||12,tn=(S.mgd||{})[day()]||0,f=freshList().slice(0,Math.max(0,per-tn)),c=stats(),rd=readIds().length,sp=S.mgsp||{};
  app.innerHTML='<nav class="bar"><a href="#">← Home</a><span class="crumb">Mastery gym</span></nav><article class="band"><div class="wrap">'+
  '<h1>Mastery gym</h1><p>Reading a lesson is not knowing it. Here every key term, proof text and idea from the lessons you have read is <b>tested</b> until it comes without thinking: first you recognise it, then recall it, then produce it with no options, then answer against the clock, then say it from memory. Miss one and it drops a stage and comes back sooner. Get it right and the gaps grow from a day to months.</p>'+
  '<div class="mgs"><div><b>'+c[0]+'</b>started</div><div><b>'+c[1]+'</b>can produce</div><div><b>'+c[2]+'</b>from memory</div><div><b>'+c[3]+'</b>automatic</div></div>'+
  '<div class="mgbar"><i style="width:'+P(c[3],A.length)+'%"></i></div><p class="mgm">'+c[3]+' of '+A.length+' items automatic. '+(rd?'':'Read a lesson first: the gym trains what you have read.')+'</p>'+
  '<div class="next"><button id="mggo" '+(d.length+f.length?'':'disabled')+'>'+(d.length+f.length?'Train: '+d.length+' to review, '+f.length+' new':'All done for today')+'</button>'+
  '<button class="ghost" id="mgsp" '+(c[1]>=8?'':'disabled')+'>60-second sprint'+(sp.b?' · best '+sp.b:'')+'</button></div>'+
  '<p class="mgm">The sprint measures how automatic you are: as many right answers as you can in 60 seconds, on items you already know. Walking-level knowledge is fast <i>and</i> right. '+(c[1]<8?'It opens once 8 items reach "can produce".':'')+'</p>'+
  '<label class="mgm">New items a day <select id="mgper">'+[6,12,20,30].map(function(n){return'<option '+(n==per?'selected':'')+'>'+n+'</option>'}).join('')+'</select></label>'+
  '<h3>By lesson</h3>'+readIds().slice(-30).reverse().map(function(id){var its=A.filter(function(x){return x.l===id}),a=its.filter(function(x){return lvOf(x)>=7}).length,s=its.filter(function(x){return lvOf(x)>=1}).length;return its.length?'<p><a href="#mg-l-'+id+'">'+E(D.L[id].t)+'</a><br><span class="mgm">'+s+' of '+its.length+' started · '+a+' automatic</span><span class="mgbar" style="display:block"><i style="width:'+P(a,its.length)+'%"></i></span></p>':''}).join('')+
  '</div></article>';
  document.getElementById('mgper').onchange=function(e){S.mgn=+e.target.value;sv();hub()};
  document.getElementById('mggo').onclick=function(){run(sh(d).slice(0,40),f)};document.getElementById('mgsp').onclick=sprint;scrollTo(0,0)}
function run(dueL,fresh,title){var q=[],newK={};fresh.forEach(function(x){newK[x.key]=1});
  // interleave: new items and reviews mixed, never two from the same lesson in a row when it can be avoided
  var mix=sh(dueL.concat(fresh));for(var a=1;a<mix.length;a++)if(mix[a].l===mix[a-1].l){for(var b=a+1;b<mix.length;b++)if(mix[b].l!==mix[a-1].l){var t=mix[a];mix[a]=mix[b];mix[b]=t;break}}
  q=mix.slice();var i=0,ok=0,tot=0,streak=0,best=0,ups=0,missed={};
  function next(){if(i>=q.length)return end();var it=q[i],lv=Math.max(0,lvOf(it)),k=resolve(it,kindOf(it,lv));
    app.innerHTML='<nav class="bar"><a href="#mg">← Mastery gym</a><span class="crumb">'+(title?E(title)+' · ':'')+(i+1)+' / '+q.length+'</span></nav><div class="prog"><span style="width:'+P(i,q.length)+'%"></span></div><div class="band"><div class="wrap"><div class="mgtop"><span>'+(lvOf(it)<0?'New · ':'')+'Stage: '+NAMES[Math.max(1,lv)]+' · '+({v:'Term',q:'Idea',e:'Proof text'})[it.t]+'</span><span>'+(streak>1?'<b>🔥 '+streak+' in a row</b>':'')+'</span></div><div id="mgq"></div><p class="mgm" style="margin-top:14px">From: '+E(D.L[it.l].t)+'</p></div></div>';
    ask(document.getElementById('mgq'),it,k,function(good){tot++;if(good){ok++;streak++;best=Math.max(best,streak);xp(2)}else streak=0;
      if(!missed[it.key]){var before=lvOf(it);var nl=grade(it,good);if(newK[it.key]){S.mgd=S.mgd||{};S.mgd[day()]=(S.mgd[day()]||0)+1;delete newK[it.key];sv()}if(good&&nl>before)ups++}
      if(!good){missed[it.key]=1;q.splice(Math.min(q.length,i+4),0,it)}i++;next()});scrollTo(0,0)}
  function end(){app.innerHTML='<nav class="bar"><a href="#mg">← Mastery gym</a></nav><div class="band"><div class="wrap"><h1>Done</h1><div class="mgs"><div><b>'+P(ok,tot)+'%</b>accuracy</div><div><b>'+ok+'/'+tot+'</b>right</div><div><b>'+best+'</b>best streak</div><div><b>'+ups+'</b>stages up</div></div><p>Anything you missed came back until you got it and will return sooner. '+stats()[3]+' items are now automatic.</p><div class="next"><a class="btn" href="#mg">Back to the gym</a></div></div></div>'}
  if(!q.length){hub();return}next()}
function sprint(){var known=items().filter(function(x){return lvOf(x)>=3}),score=0,n=0,end=Date.now()+60000;
  function next(){if(Date.now()>=end)return fin();var it=known[Math.floor(Math.random()*known.length)],k=it.t==='v'?sh(['mean','term'])[0]:it.t==='q'?'mc':sh(['eref','emean'])[0];
    var left=Math.max(0,Math.round((end-Date.now())/1000));
    app.innerHTML='<nav class="bar"><a href="#mg">← Stop</a><span class="crumb">Sprint · '+left+'s left · '+score+' right</span></nav><div class="band"><div class="wrap"><div id="mgq"></div></div></div>';
    ask(document.getElementById('mgq'),it,k,function(g){n++;if(g)score++;else grade(it,false);next()});
    // in a sprint there is no "Next" pause: move on straight after the answer
    var mo=new MutationObserver(function(){var b=document.getElementById('mgn');if(b){mo.disconnect();var okd=document.querySelector('#mgq .mgfb.ok');setTimeout(function(){b.click()},okd?250:1100)}});mo.observe(document.getElementById('mgq'),{childList:true,subtree:true})}
  function fin(){var sp=S.mgsp=S.mgsp||{};var nb=score>(sp.b||0);sp.b=Math.max(sp.b||0,score);sp[day()]=Math.max(sp[day()]||0,score);sv();xp(score);
    app.innerHTML='<nav class="bar"><a href="#mg">← Mastery gym</a></nav><div class="band"><div class="wrap"><div class="big pass">'+score+'</div><p>'+score+' right out of '+n+' in 60 seconds.'+(nb?' New best!':' Best: '+sp.b+'.')+' As things become automatic this number climbs, because you stop needing to think.</p><div class="next"><button id="mgag">Again</button><a class="btn ghost" href="#mg">Back</a></div></div></div>';document.getElementById('mgag').onclick=sprint}
  if(!known.length)return hub();next()}
function lessonDeck(id){var its=items().filter(function(x){return x.l===id});if(!its.length)return hub();var m=M(),n=Date.now();
  run(its.filter(function(x){return!m[x.key]||m[x.key].d<=n||m[x.key].lv<3}),[],D.L[id].t)}
window.mgRoute=function(h){ITEMS=null;if(h==='mg')return hub();var m=h.match(/^mg-l-(.+)$/);if(m&&D.L[m[1]])return lessonDeck(m[1]);return hub()};
// home card + a button at the end of each lesson
function deco(){var ap=document.getElementById('app');if(!ap||!D)return;var h=location.hash.slice(1);
  if(!h||/^lv\d+$/.test(h)){var hdr=ap.querySelector('header.top .wrap');if(hdr&&!hdr.querySelector('.mgcard')){var d=due().length,c=stats(),a=document.createElement('a');a.className='mgcard';a.href='#mg';
    a.innerHTML='<b>Mastery gym'+(d?' · '+d+' to review':'')+'</b>Drill what you have read until it is automatic: terms, proof texts and ideas, tested and spaced. '+c[3]+' items automatic.';var cont=hdr.querySelector('a.btn.cont');if(cont&&cont.nextSibling)hdr.insertBefore(a,cont.nextSibling);else hdr.appendChild(a)}}
  var lm=h.match(/^(?:l|r)-(.+)$/);if(lm&&D.L[lm[1]]){var nx=ap.querySelector('article .next');if(nx&&!nx.querySelector('.mglk')){var its=items().filter(function(x){return x.l===lm[1]}).length;if(its){var b=document.createElement('a');b.className='btn ghost mglk';b.href='#mg-l-'+lm[1];b.textContent='Lock it in ('+its+')';nx.insertBefore(b,nx.firstChild)}}}}
var dt=null;new MutationObserver(function(){clearTimeout(dt);dt=setTimeout(deco,60)}).observe(document.getElementById('app')||document.body,{childList:true});
})();
