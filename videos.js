(function(){'use strict';
function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function isFb(u){try{var x=new URL(u);return /(^|\.)facebook\.com$/.test(x.hostname)||x.hostname==='fb.watch';}catch(e){return false;}}
function embedUrl(v,auto,muted){return 'https://www.facebook.com/plugins/video.php?href='+encodeURIComponent(v.url)+'&show_text=false&width=1280'+(auto?'&autoplay=true':'')+(muted?'&mute=1':'');}
function short(n){return n.toFixed(1).replace(/\.0$/,'');}
function fmtViews(n){if(n==null||isNaN(n))return'';n=Number(n);if(n>=1e6)return short(n/1e6)+'M views';if(n>=1e3)return short(n/1e3)+'K views';return n+(n===1?' view':' views');}
function daysOld(d){return Math.floor((Date.now()-new Date(d+'T00:00:00').getTime())/864e5);}
function ago(d){if(!d)return'';var n=daysOld(d);if(isNaN(n))return'';if(n<=0)return'aaj';if(n===1)return'kal';
 if(n<7)return n+' din pehle';if(n<30){var w=Math.floor(n/7);return w+(w===1?' hafta':' hafte')+' pehle';}
 if(n<365){var m=Math.floor(n/30);return m+(m===1?' mahina':' mahine')+' pehle';}return Math.floor(n/365)+' saal pehle';}
function isNew(v){return !!v.date&&daysOld(v.date)<7;}
function meta(v){return [fmtViews(v.views),ago(v.date)].filter(Boolean).join(' · ');}
function watchUrl(v){return v.slug?'/watch/'+encodeURIComponent(v.slug):'/';}
function sortNew(a,b){return String(b.date||'').localeCompare(String(a.date||''));}
function sortViews(a,b){return (b.views||0)-(a.views||0)||sortNew(a,b);}

/* ---------- shell: sidebar, search ---------- */
var body=document.body,watching=body.classList.contains('watching');
var mq=window.matchMedia('(max-width:1000px)');
var menuBtn=$('menu-btn'),scrim=$('scrim'),search=$('video-search'),sForm=$('search-form');
function overlayMode(){return watching||mq.matches;}
function setOpen(o){body.classList.toggle('side-open',o);if(menuBtn)menuBtn.setAttribute('aria-expanded',o?'true':'false');}
try{if(!watching&&localStorage.getItem('fn_side')==='mini')body.classList.add('side-mini');}catch(e){}
if(menuBtn)menuBtn.addEventListener('click',function(){
 if(overlayMode())setOpen(!body.classList.contains('side-open'));
 else{var m=body.classList.toggle('side-mini');try{localStorage.setItem('fn_side',m?'mini':'full');}catch(e){}}});
if(scrim)scrim.addEventListener('click',function(){setOpen(false);});
document.addEventListener('keydown',function(e){if(e.key==='Escape')setOpen(false);});
var sOpen=$('search-open'),sClose=$('search-close');
if(sOpen)sOpen.addEventListener('click',function(){body.classList.add('search-open');if(search)search.focus();});
if(sClose)sClose.addEventListener('click',function(){body.classList.remove('search-open');});

/* ---------- cards + hover preview ---------- */
var previewing=null,fine=window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine)').matches;
function stopPreview(root){var s=root.querySelector('.preview-slot');if(s)s.innerHTML='';root.classList.remove('previewing');if(previewing===root)previewing=null;}
function startPreview(root,v){if(previewing===root)return;if(previewing)stopPreview(previewing);
 var s=root.querySelector('.preview-slot');if(!s)return;
 s.innerHTML='<iframe src="'+embedUrl(v,true,true)+'" title="" tabindex="-1" aria-hidden="true" allow="autoplay; encrypted-media"></iframe>';
 root.classList.add('previewing');previewing=root;}
function bindPreview(root,v){var timer=null;
 if(fine){root.addEventListener('mouseenter',function(){timer=setTimeout(function(){startPreview(root,v);},450);});
  root.addEventListener('mouseleave',function(){clearTimeout(timer);stopPreview(root);});}
 else if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(en){
   if(en.intersectionRatio>=0.75)timer=setTimeout(function(){startPreview(root,v);},900);
   else{clearTimeout(timer);if(previewing===root)stopPreview(root);}});},{threshold:[0,0.75]});io.observe(root);}}
function thumbHtml(v,withPlay){var w=watchUrl(v);
 return '<a class="video-thumb" href="'+w+'" aria-label="Dekho: '+esc(v.title||'FableNow video')+'">'+
  '<img src="'+esc(v.thumbnail||'/assets/storyteller.jpg')+'" alt="" loading="lazy" width="640" height="360">'+
  '<span class="preview-slot" aria-hidden="true"></span>'+
  (v.duration?'<span class="duration-badge">'+esc(v.duration)+'</span>':'')+(isNew(v)?'<span class="new-badge">Naya</span>':'')+
  (withPlay?'<span class="play-btn" aria-hidden="true"></span>':'')+'</a>';}
function makeCard(v){var card=document.createElement('article');card.className='card';var w=watchUrl(v);
 card.innerHTML=thumbHtml(v,false)+'<div class="card-body"><img class="avatar" src="/assets/storyteller.jpg" alt="" width="36" height="36" loading="lazy"><div>'+
  '<h3><a href="'+w+'">'+esc(v.title||'FableNow video')+'</a></h3><p class="sub">FableNow</p><p class="sub">'+esc(meta(v))+'</p></div></div>';
 bindPreview(card,v);return card;}
function makeMini(v){var m=document.createElement('article');m.className='mini';var w=watchUrl(v);
 m.innerHTML=thumbHtml(v,false)+'<div class="mini-body"><h3><a href="'+w+'">'+esc(v.title||'FableNow video')+'</a></h3><p class="sub">FableNow</p><p class="sub">'+esc(meta(v))+'</p></div>';return m;}
function makeFeature(el,v){var w=watchUrl(v);
 el.innerHTML=thumbHtml(v,true)+'<div><h2><a href="'+w+'">'+esc(v.title||'FableNow video')+'</a></h2>'+
  '<p class="sub">'+esc(meta(v))+'</p><p class="feature-desc">'+esc(v.description||'')+'</p>'+
  '<div class="feature-actions"><a class="btn btn-primary" href="'+w+'">Dekho</a><a class="btn" href="'+esc(v.url)+'" target="_blank" rel="noopener">Facebook par dekho</a></div></div>';
 bindPreview(el,v);}
function comingTile(){var d=document.createElement('div');d.className='coming';
 d.innerHTML='<strong>Agli kahani roz raat 7:30 baje</strong><p>Shanivaar ko poori film aati hai.</p><a href="https://www.facebook.com/fablenowstories/" target="_blank" rel="noopener">Facebook page follow karo</a>';return d;}

/* ---------- data ---------- */
var PAGE=12,all=[],cats=[],st={q:'',group:'',cat:'',shown:PAGE,key:watching?'':'home',view:'feed'};
var grid=$('video-grid');
function catBySlug(s){for(var i=0;i<cats.length;i++)if(cats[i].slug===s)return cats[i];return null;}
function inCat(v,c){var n=c.name.toLowerCase();return v.category===c.name||(v.tags||[]).some(function(t){return String(t).toLowerCase()===n;});}
function usedCats(){return cats.filter(function(c){return all.some(function(v){return inCat(v,c);});});}

/* ---------- feed (home page only) ---------- */
function filtered(){var q=st.q.trim().toLowerCase(),list=all.slice(),note=$('note');if(note)note.hidden=true;
 if(st.group==='new'){var n=list.filter(isNew);if(!n.length&&list.length){n=[list[0]];if(note){note.textContent='Pichle 7 din mein nayi video nahi aayi. Sab se latest dikha rahe hain.';note.hidden=false;}}list=n;}
 if(st.cat){var c=catBySlug(st.cat);if(c)list=list.filter(function(v){return inCat(v,c);});}
 if(q)list=list.filter(function(v){return((v.title||'')+' '+(v.category||'')+' '+((v.tags||[]).join(' '))).toLowerCase().indexOf(q)!==-1;});
 if(st.group==='trending')list.sort(sortViews);else list.sort(sortNew);
 return list;}
function feedTitle(){var q=st.q.trim();if(q)return '"'+q+'" ke nateeje';if(st.group==='new')return 'Naye';if(st.group==='trending')return 'Trending';
 if(st.cat){var c=catBySlug(st.cat);return c?c.name:'';}return '';}
function render(){if(!grid)return;
 var list=filtered(),plain=!st.q.trim()&&!st.group&&!st.cat,ft=$('feed-title'),fe=$('feature'),title=feedTitle();
 if(ft){ft.hidden=!title;ft.textContent=title;}
 if(fe){fe.hidden=true;fe.innerHTML='';
  if(plain&&list.length){var feat=list.filter(function(v){return v.featured;})[0]||list[0];makeFeature(fe,feat);fe.hidden=false;list=list.filter(function(v){return v!==feat;});}}
 grid.innerHTML='';
 list.slice(0,st.shown).forEach(function(v){grid.appendChild(makeCard(v));});
 if(plain&&list.length<3&&all.length)grid.appendChild(comingTile());
 if(!all.length)grid.innerHTML='<p class="empty">Pehli kahani jald aa rahi hai. Tab tak <a href="https://www.facebook.com/fablenowstories/">Facebook page</a> dekho.</p>';
 else if(!plain&&!list.length){grid.innerHTML='<div class="empty"><p>Is search ya category mein koi video nahi mili.</p><button class="btn" id="clear-filters" type="button">Sab videos dekho</button></div>';
  $('clear-filters').addEventListener('click',function(){if(search)search.value='';st.q='';go('home');});}
 var lm=$('load-more');if(lm)lm.hidden=list.length<=st.shown;}

/* ---------- routing: / , #new , #trending , #cat/<slug> , #categories ---------- */
function parse(){var h='';try{h=decodeURIComponent(location.hash.slice(1));}catch(e){}
 var r={view:'feed',group:'',cat:'',key:'home'};
 if(h==='categories'){r.view='cats';r.key='categories';}
 else if(h==='new'||h==='trending'){r.group=h;r.key=h;}
 else if(h.indexOf('cat/')===0){r.cat=h.slice(4);r.key='cat/'+r.cat;}
 return r;}
function markActive(){document.querySelectorAll('[data-route]').forEach(function(a){a.classList.toggle('active',a.getAttribute('data-route')===st.key);});
 document.querySelectorAll('#chips .chip').forEach(function(c){c.classList.toggle('active',c.getAttribute('data-route')===st.key);});}
function route(){var r=parse();st.view=r.view;st.group=r.group;st.cat=r.cat;st.key=r.key;st.shown=PAGE;
 var vf=$('view-feed'),vc=$('view-categories'),ab=document.querySelector('.about');
 if(vf)vf.hidden=r.view!=='feed';if(vc)vc.hidden=r.view!=='cats';
 if(ab)ab.hidden=r.key!=='home'||!!st.q.trim();
 markActive();if(r.view==='feed')render();}
function go(key){if(key==='home'){history.pushState(null,'',location.pathname);route();}else location.hash=key;}

function buildNav(){var used=usedCats(),wrap=$('side-cats-wrap'),sc=$('side-cats'),chips=$('chips'),cl=$('category-list');
 if(sc&&used.length){wrap.hidden=false;sc.innerHTML=used.map(function(c){return '<a class="side-link" href="/#cat/'+esc(c.slug)+'" data-route="cat/'+esc(c.slug)+'"><span>'+esc(c.name)+'</span></a>';}).join('');}
 if(chips){var items=[['home','Sab'],['new','Naye'],['trending','Trending']].concat(used.map(function(c){return['cat/'+c.slug,c.name];}));
  chips.innerHTML=items.map(function(i){return '<button class="chip" type="button" data-route="'+esc(i[0])+'">'+esc(i[1])+'</button>';}).join('');
  chips.addEventListener('click',function(e){var b=e.target.closest('.chip');if(b)go(b.getAttribute('data-route'));});}
 if(cl){cl.innerHTML=used.map(function(c){var n=all.filter(function(v){return inCat(v,c);}).length;
  return '<a class="cat-tile" href="/#cat/'+esc(c.slug)+'" data-route-link="cat/'+esc(c.slug)+'"><strong>'+esc(c.name)+'</strong><span>'+esc(c.description||'')+'</span><em>'+n+(n===1?' video':' videos')+'</em></a>';}).join('')||'<p class="empty">Categories jald aa rahi hain.</p>';}}

/* sidebar links keep the single-page feel on the home page */
if(grid){
 if(grid)grid.innerHTML=new Array(9).join('<div class="sk"><div class="sk-thumb"></div><div class="sk-line"></div><div class="sk-line short"></div></div>');
 document.addEventListener('click',function(e){var a=e.target.closest('a[data-route]');if(!a)return;
  var k=a.getAttribute('data-route');if(!k||a.closest('#chips'))return;
  if(location.pathname==='/'||location.pathname==='/index.html'){e.preventDefault();setOpen(false);go(k);}});
 window.addEventListener('hashchange',route);
 var lm=$('load-more');if(lm)lm.addEventListener('click',function(){st.shown+=PAGE;render();});
}
if(sForm&&grid){
 sForm.addEventListener('submit',function(e){e.preventDefault();body.classList.remove('search-open');});
 search.addEventListener('input',function(){st.q=search.value;
  if(st.q.trim()&&st.key!=='home'){history.replaceState(null,'',location.pathname);}
  st.shown=PAGE;route();});
 search.addEventListener('keydown',function(e){if(e.key==='Escape'){search.value='';st.q='';route();}});
}

/* ---------- load ---------- */
Promise.all([fetch('/videos.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json();}),
 fetch('/categories.json').then(function(r){return r.ok?r.json():[];}).catch(function(){return[];})])
.then(function(res){
 all=(Array.isArray(res[0])?res[0]:(res[0].videos||[])).filter(function(v){return v&&v.url&&isFb(v.url)&&v.status!=='draft';});
 all.sort(sortNew);cats=res[1]||[];
 buildNav();
 var up=$('upnext');
 if(up&&!up.children.length){var cur=body.getAttribute('data-slug');
  var rest=all.filter(function(v){return v.slug!==cur;});
  if(!rest.length)up.innerHTML='<p class="empty">Aur kahaaniyan jald aa rahi hain. Roz raat 7:30 baje nayi kahani aati hai.</p>';
  rest.slice(0,12).forEach(function(v){up.appendChild(makeMini(v));});}
 if(grid){var q=new URLSearchParams(location.search).get('q');if(q&&search){search.value=q;st.q=q;}route();}
 else markActive();
}).catch(function(){if(grid)grid.innerHTML='<p class="empty">Videos load nahi huin. <a href="https://www.facebook.com/fablenowstories/">Facebook page</a> par dekho.</p>';});
})();
