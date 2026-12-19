(function(){'use strict';
var grid=document.getElementById('video-grid'),search=document.getElementById('video-search');
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function isFb(u){try{var x=new URL(u);return /(^|\.)facebook\.com$/.test(x.hostname)||x.hostname==='fb.watch';}catch(e){return false;}}
function embedUrl(v,auto,muted){return 'https://www.facebook.com/plugins/video.php?href='+encodeURIComponent(v.url)+'&show_text=false&width=1280'+(auto?'&autoplay=true':'')+(muted?'&mute=1':'');}
function fmtViews(n){if(n==null||isNaN(n))return'';n=Number(n);if(n>=1e6)return(n/1e6).toFixed(1).replace(/\.0$/,'')+'M views';if(n>=1e3)return(n/1e3).toFixed(1).replace(/\.0$/,'')+'K views';return n+' views';}
function isNew(v){return v.date&&(Date.now()-new Date(v.date+'T00:00:00').getTime())<7*864e5;}
function showView(name){['home','videos','categories'].forEach(function(n){var el=document.getElementById('view-'+n);if(el)el.hidden=n!==name;});
 document.querySelectorAll('[data-view-link]').forEach(function(a){a.classList.toggle('active',a.getAttribute('data-view-link')===name);});stopAll();}
function route(){var h=location.hash;showView(h==='#home'?'home':h==='#categories'?'categories':'videos');}
window.addEventListener('hashchange',route);
var previewing=null,fine=window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine)').matches;
function stopAll(){document.querySelectorAll('.video-card.previewing').forEach(function(c){var s=c.querySelector('.preview-slot');if(s)s.innerHTML='';c.classList.remove('previewing');});previewing=null;}
function startPreview(card,v){if(previewing===card)return;stopAll();var s=card.querySelector('.preview-slot');if(!s)return;
 s.innerHTML='<iframe src="'+embedUrl(v,true,true)+'" title="" tabindex="-1" aria-hidden="true" allow="autoplay; encrypted-media"></iframe>';card.classList.add('previewing');previewing=card;}
function stopPreview(card){var s=card.querySelector('.preview-slot');if(s)s.innerHTML='';card.classList.remove('previewing');if(previewing===card)previewing=null;}
function makeCard(v){
 var card=document.createElement('article');card.className='video-card';
 var watch=v.slug?'/watch/'+encodeURIComponent(v.slug):'#videos';
 card.innerHTML='<a class="video-thumb" href="'+watch+'" aria-label="Dekho: '+esc(v.title||'FableNow video')+'">'+
  '<img src="'+esc(v.thumbnail||'/assets/storyteller.jpg')+'" alt="'+esc(v.title||'FableNow Hindi horror video')+' — thumbnail" loading="lazy" width="640" height="360">'+
  '<span class="preview-slot" aria-hidden="true"></span>'+
  (v.duration?'<span class="duration-badge">'+esc(v.duration)+'</span>':'')+(isNew(v)?'<span class="new-badge">NEW</span>':'')+
  '<span class="play-btn" aria-hidden="true"></span></a>'+
  '<div class="card-meta"><img class="card-avatar" src="/assets/storyteller.jpg" alt="" width="36" height="36" loading="lazy"><div>'+
  '<h2><a href="'+watch+'">'+esc(v.title||'FableNow video')+'</a></h2>'+
  '<p class="card-sub">FableNow'+(v.category?' · '+esc(v.category):'')+(fmtViews(v.views)?' · '+fmtViews(v.views)+' (Facebook)':'')+(v.date?' · '+esc(v.date):'')+'</p></div></div>';
 var timer=null;
 if(fine){card.addEventListener('mouseenter',function(){timer=setTimeout(function(){startPreview(card,v);},450);});
  card.addEventListener('mouseleave',function(){clearTimeout(timer);stopPreview(card);});}
 else if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(en){
   if(en.intersectionRatio>=0.75)timer=setTimeout(function(){startPreview(card,v);},900);
   else{clearTimeout(timer);if(previewing===card)stopPreview(card);}});},{threshold:[0,0.75]});io.observe(card);}
 return card;}
if(grid)grid.innerHTML='<div class="skeleton"></div>'.repeat(6);
var PAGE=9,shown=PAGE,all=[],group='all';
function filtered(){
 var q=search?search.value.trim().toLowerCase():'';
 var cat=(document.getElementById('cat-filter')||{}).value||'';
 var sort=(document.getElementById('sort-select')||{}).value||'newest';
 var list=all.slice(),note=document.getElementById('group-note');if(note)note.hidden=true;
 if(group==='new'){list=list.filter(isNew);if(!list.length&&all.length){list=[all[0]];if(note){note.textContent='Pichle 7 din mein nayi video nahi — sab se latest dikha rahe hain.';note.hidden=false;}}}
 if(cat)list=list.filter(function(v){return v.category===cat||(v.tags||[]).indexOf(cat)!==-1;});
 if(q)list=list.filter(function(v){return ((v.title||'')+' '+(v.category||'')+' '+((v.tags||[]).join(' '))).toLowerCase().indexOf(q)!==-1;});
 if(group==='trending'||sort==='popular')list.sort(function(a,b){return (b.views||0)-(a.views||0)||String(b.date||'').localeCompare(String(a.date||''));});
 else list.sort(function(a,b){return String(b.date||'').localeCompare(String(a.date||''));});
 return list;}
function render(){
 if(!grid)return;var list=filtered();grid.innerHTML='';
 if(!list.length){grid.innerHTML='<p class="empty">Is naam/category ki video nahi mili. <a href="#videos" id="clear-filters">Sab videos dekho</a></p>';
  var c=document.getElementById('clear-filters');if(c)c.addEventListener('click',function(){if(search)search.value='';var cf=document.getElementById('cat-filter');if(cf)cf.value='';group='all';render();});}
 list.slice(0,shown).forEach(function(v){grid.appendChild(makeCard(v));});
 var lm=document.getElementById('load-more');if(lm)lm.hidden=list.length<=shown;}
function fill(id,list){var el=document.getElementById(id);if(!el)return;el.innerHTML='';
 if(!list.length){el.innerHTML='<p class="empty">Jald aa rahi hai.</p>';return;}
 list.forEach(function(v){el.appendChild(makeCard(v));});}
Promise.all([fetch('/videos.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json();}),
 fetch('/categories.json').then(function(r){return r.ok?r.json():[];}).catch(function(){return[];})])
.then(function(res){
 all=(Array.isArray(res[0])?res[0]:(res[0].videos||[])).filter(function(v){return v&&v.url&&isFb(v.url)&&v.status!=='draft';});
 all.sort(function(a,b){return String(b.date||'').localeCompare(String(a.date||''));});
 var cats=res[1]||[],cf=document.getElementById('cat-filter');
 cats.forEach(function(c){if(cf){var o=document.createElement('option');o.value=c.name;o.textContent=c.name;cf.appendChild(o);}});
 var cl=document.getElementById('category-list');
 if(cl){cl.innerHTML='';cats.forEach(function(c){var n=all.filter(function(v){return v.category===c.name;}).length;
   var a=document.createElement('a');a.className='category-card';a.href='#videos';
   a.innerHTML='<strong>'+esc(c.name)+'</strong><span>'+esc(c.description||'')+'</span><em>'+n+' video'+(n===1?'':'s')+'</em>';
   a.addEventListener('click',function(){if(cf)cf.value=c.name;shown=PAGE;render();});cl.appendChild(a);});}
 if(!all.length){if(grid)grid.innerHTML='<p class="empty">Pehli video jald aa rahi hai.</p>';return;}
 var feat=all.filter(function(v){return v.featured;})[0]||all[0];
 fill('featured-video',[feat]);fill('latest-grid',all.slice(0,6));
 var byViews=all.slice().sort(function(a,b){return(b.views||0)-(a.views||0);});
 fill('trending-grid',byViews.slice(0,6));fill('popular-grid',byViews.slice(0,6));
 var rel=document.getElementById('related-grid');
 if(rel){var cur=window.FABLENOW_VIDEO&&window.FABLENOW_VIDEO.slug;
  fill('related-grid',all.filter(function(v){return v.slug!==cur;}).slice(0,6));
  if(!rel.children.length)rel.innerHTML='<p class="empty">Aur kahaaniyan jald aa rahi hain. <a href="/#videos">Sab videos dekho</a></p>';}
 render();
 var q=new URLSearchParams(location.search).get('q');
 if(q&&search){setSearch(true);search.value=q;shown=PAGE;render();}
}).catch(function(){if(grid)grid.innerHTML='<p class="empty">Videos load nahi huin. <a href="https://www.facebook.com/fablenowstories/">Facebook page</a> par dekho.</p>';});
document.querySelectorAll('[data-group]').forEach(function(b){b.addEventListener('click',function(){
 group=b.getAttribute('data-group');shown=PAGE;
 document.querySelectorAll('[data-group]').forEach(function(x){x.classList.toggle('active',x===b);});render();});});
['cat-filter','sort-select'].forEach(function(id){var el=document.getElementById(id);
 if(el)el.addEventListener('change',function(){shown=PAGE;render();});});
var lm=document.getElementById('load-more');if(lm)lm.addEventListener('click',function(){shown+=PAGE;render();});
var sT=document.getElementById('search-toggle'),sF=document.getElementById('search-form');
function setSearch(open){if(!search)return;search.hidden=!open;if(sF)sF.classList.toggle('open',open);
 if(sT)sT.setAttribute('aria-expanded',open?'true':'false');if(open)search.focus();}
if(sT)sT.addEventListener('click',function(){setSearch(search.hidden);});
if(search){search.addEventListener('input',function(){
 if(location.pathname==='/'&&location.hash!=='#videos'&&search.value.trim()){history.replaceState(null,'','#videos');showView('videos');}
 shown=PAGE;render();});
 search.addEventListener('keydown',function(e){if(e.key==='Escape'){search.value='';render();setSearch(false);}});}
route();
})();
