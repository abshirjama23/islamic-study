// Arabic takes over: English words the learner has learned are shown in Arabic in lessons and video captions.
(function(){
var S={},M=null,on=localStorage.getItem('immerse')!=='off',map=[],re=null;
function load(){try{S=JSON.parse(localStorage.getItem('ar1')||'{}')}catch(e){S={}}
  map=[];if(!M)return;var vw=S.vw||{},rd=S.read||{};
  Object.keys(M.w).forEach(function(en){var x=M.w[en];if(vw[x[0]]&&vw[x[0]].b>=2)map.push([en,x[1]])});
  Object.keys(M.t).forEach(function(en){var x=M.t[en];if(rd[x[0]])map.push([en,x[1]])});
  map.sort(function(a,b){return b[0].length-a[0].length});
  re=map.length?new RegExp("\\b("+map.map(function(m){return m[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+")s?\\b","gi"):null}
function arOf(w){w=w.toLowerCase();for(var i=0;i<map.length;i++){var e=map[i][0];if(w===e||w===e+'s')return map[i][1]}return null}
var SKIP='.a,.am,.imx,.ay,.ar,.ara,.art,.gm,.gbox,[dir=rtl],nav,button,textarea,input,script,style,#nsh,#imb,label';
function lessonView(){return /^#(l|r|t)-/.test(location.hash)}
function swap(root){if(!on||!re||!lessonView())return;var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),list=[],n;
  while(n=w.nextNode()){if(!/[A-Za-z]/.test(n.nodeValue))continue;var pe=n.parentElement;if(!pe||pe.closest(SKIP))continue;re.lastIndex=0;if(re.test(n.nodeValue))list.push(n)}
  list.forEach(function(n){var t=n.nodeValue,f=document.createDocumentFragment(),last=0;re.lastIndex=0;
    t.replace(re,function(m,g,i){var ar=arOf(m);if(!ar)return m;if(i>last)f.appendChild(document.createTextNode(t.slice(last,i)));
      var sp=document.createElement('span');sp.className='imx';sp.textContent=ar;sp.setAttribute('data-en',m);f.appendChild(sp);last=i+m.length;return m});
    if(last<t.length)f.appendChild(document.createTextNode(t.slice(last)));if(last)n.parentNode.replaceChild(f,n)})}
function caps(){if(!on||!re)return;var v=document.getElementById('exv');if(!v||!v.textTracks)return;
  [].forEach.call(v.textTracks,function(tr){if(tr.mode==='disabled')tr.mode='hidden';var c=tr.cues;if(!c||tr._imx)return;tr._imx=1;
    [].forEach.call(c,function(q){re.lastIndex=0;q.text=q.text.replace(re,function(m){return arOf(m)||m})})})}
var css=document.createElement('style');css.textContent=
 ".imx{unicode-bidi:isolate;direction:rtl;font-family:Amiri,'Amiri Quran',serif;font-size:1.3em;line-height:1;padding:0 .12em;border-bottom:1px dotted currentColor;cursor:pointer}"+
 "#imt{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom));z-index:150;background:#1f1a16;color:#fff;padding:10px 16px;border-radius:18px;font:600 15px -apple-system,'Segoe UI',sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.3)}"+
 "#imb{margin:14px auto 0;max-width:860px;padding:12px 14px;border-radius:14px;border:1px solid rgba(217,178,111,.55);background:rgba(217,178,111,.12);font:14px/1.5 -apple-system,'Segoe UI',sans-serif}"+
 "#imb b{font-weight:700}#imb button{margin-left:8px;padding:4px 10px;border-radius:14px;border:1px solid currentColor;background:transparent;color:inherit;font:600 13px -apple-system,'Segoe UI',sans-serif}";
document.head.appendChild(css);
var tt=null;document.addEventListener('click',function(e){var s=e.target.closest&&e.target.closest('.imx');if(!s)return;e.preventDefault();e.stopPropagation();
  var t=document.getElementById('imt');if(!t){t=document.createElement('div');t.id='imt';document.body.appendChild(t)}
  t.textContent=s.textContent+' = '+s.getAttribute('data-en');clearTimeout(tt);tt=setTimeout(function(){t.remove()},2200)},true);
function banner(){var h=location.hash;if(h&&h!=='#')return;var app=document.getElementById('app');if(!app||document.getElementById('imb'))return;
  var top=app.querySelector('header');if(!top)return;var nw=map.length,b=document.createElement('div');b.id='imb';
  b.innerHTML=nw?('<b>Arabic takes over:</b> '+nw+' English word'+(nw>1?'s are':' is')+' now written in Arabic in your lessons and video captions, because you know '+(nw>1?'them':'it')+'. Tap one to see the English.'+
     '<button type="button" id="imo">'+(on?'Turn off':'Turn on')+'</button>'):
    '<b>Arabic takes over:</b> each word you learn in <a href="#words">Words</a> (marked &ldquo;Knew it&rdquo; twice) and each grammar term from a lesson you finish will start replacing its English in your lessons and video captions.';
  top.querySelector('.wrap')?top.querySelector('.wrap').appendChild(b):top.after(b);
  var o=document.getElementById('imo');if(o)o.onclick=function(){on=!on;localStorage.setItem('immerse',on?'on':'off');b.remove();banner()}}
var mt=null;function run(){clearTimeout(mt);mt=setTimeout(function(){var app=document.getElementById('app')||document.body;load();banner();swap(app);caps()},40)}
fetch('data/immerse.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(j){M=j;run();
  new MutationObserver(run).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
  addEventListener('hashchange',run);document.addEventListener('load',function(e){if(e.target&&e.target.tagName==='TRACK')setTimeout(caps,50)},true);document.addEventListener('loadedmetadata',function(){setTimeout(caps,200)},true)}).catch(function(){});
})();
