(function(){
'use strict';
var grid=document.getElementById('video-grid');
var featured=document.getElementById('featured-video');
var search=document.getElementById('video-search');
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function isFb(u){try{var x=new URL(u);return/(^|\.)facebook\.com$/.test(x.hostname)||x.hostname==='fb.watch';}catch(e){return false;}}
var FB='<svg class="fb-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5V11H8.5v3H11v7h2.5z"/></svg>';
/* ---- views: Home / Videos, default Videos ---- */
function showView(name){
  var home=document.getElementById('view-home'),vids=document.getElementById('view-videos');
  if(!home||!vids)return;
  home.hidden=name!=='home';vids.hidden=name==='home';
  document.querySelectorAll('[data-view-link]').forEach(function(a){
    a.classList.toggle('active',a.getAttribute('data-view-link')===(name==='home'?'home':'videos'));});
  stopAllPreviews();
}
function route(){showView(location.hash==='#home'?'home':'videos');}
window.addEventListener('hashchange',route);
/* ---- modal player (click = full play with sound) ---- */
var modal=document.createElement('div');modal.className='video-modal';modal.hidden=true;
modal.innerHTML='<div class="video-modal-backdrop" data-close></div><div class="video-modal-box" role="dialog" aria-modal="true" aria-label="Video player"><button class="video-modal-close" data-close aria-label="Band karo">&times;</button><div class="video-modal-frame"></div><p class="video-modal-title"></p></div>';
document.body.appendChild(modal);
var frame=modal.querySelector('.video-modal-frame'),mtitle=modal.querySelector('.video-modal-title');
function embedUrl(v,autoplay,muted){
  return 'https://www.facebook.com/plugins/video.php?href='+encodeURIComponent(v.url)+
  '&show_text=false&width=1280'+(autoplay?'&autoplay=true':'')+(muted?'&mute=1':'');
}
function open(v){stopAllPreviews();mtitle.textContent=v.title||'FableNow video';
  frame.innerHTML='<iframe src="'+embedUrl(v,true,false)+'" title="'+esc(v.title||'FableNow video')+'" allowfullscreen="true" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"></iframe>';
  modal.hidden=false;document.body.style.overflow='hidden';}
function close(){modal.hidden=true;frame.innerHTML='';document.body.style.overflow='';}
modal.addEventListener('click',function(e){if(e.target.hasAttribute('data-close'))close();});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!modal.hidden)close();});
/* ---- hover / in-view preview (muted, no click) ---- */
var previewing=null;
function startPreview(card,v){
  if(previewing===card||!modal.hidden)return;
  stopAllPreviews();
  var slot=card.querySelector('.preview-slot');if(!slot)return;
  slot.innerHTML='<iframe src="'+embedUrl(v,true,true)+'" title="" tabindex="-1" aria-hidden="true" allow="autoplay; encrypted-media"></iframe>';
  card.classList.add('previewing');previewing=card;
}
function stopPreview(card){
  var slot=card.querySelector('.preview-slot');if(slot)slot.innerHTML='';
  card.classList.remove('previewing');if(previewing===card)previewing=null;
}
function stopAllPreviews(){document.querySelectorAll('.video-card.previewing').forEach(stopPreview);previewing=null;}
var finePointer=window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine)').matches;
function makeCard(v){
  var card=document.createElement('article');card.className='video-card';
  card.dataset.title=(v.title||'').toLowerCase();
  card.innerHTML=
    '<button class="video-thumb" type="button" aria-label="Play: '+esc(v.title||'FableNow video')+'">'+
      '<img src="'+esc(v.thumbnail||'/assets/storyteller.jpg')+'" alt="'+esc(v.title||'FableNow Hindi horror video')+' — thumbnail" loading="lazy" width="640" height="360">'+
      '<span class="preview-slot" aria-hidden="true"></span>'+
      '<span class="fb-badge" aria-hidden="true">'+FB+'</span>'+
      (v.duration?'<span class="duration-badge">'+esc(v.duration)+'</span>':'')+
      '<span class="play-btn" aria-hidden="true"></span>'+
      '<span class="preview-label" aria-hidden="true">Preview chal raha hai</span>'+
    '</button>'+
    '<div class="card-meta"><img class="card-avatar" src="/assets/storyteller.jpg" alt="" width="36" height="36" loading="lazy">'+
    '<div><h2>'+esc(v.title||'FableNow video')+'</h2>'+
    '<p class="card-sub">FableNow'+(v.date?' · '+esc(v.date):'')+'</p></div></div>';
  var thumb=card.querySelector('.video-thumb'),timer=null;
  thumb.addEventListener('click',function(){open(v);});
  if(finePointer){
    card.addEventListener('mouseenter',function(){timer=setTimeout(function(){startPreview(card,v);},450);});
    card.addEventListener('mouseleave',function(){clearTimeout(timer);stopPreview(card);});
    thumb.addEventListener('focus',function(){timer=setTimeout(function(){startPreview(card,v);},450);});
    thumb.addEventListener('blur',function(){clearTimeout(timer);stopPreview(card);});
  }else if('IntersectionObserver' in window){
    /* mobile: jo card screen par thehra, us ka muted preview khud shuru */
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.intersectionRatio>=0.75){timer=setTimeout(function(){startPreview(card,v);},900);}
        else{clearTimeout(timer);if(previewing===card)stopPreview(card);}
      });
    },{threshold:[0,0.75]});
    io.observe(card);
  }
  return card;
}
fetch('/videos.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(data){
  var videos=(Array.isArray(data)?data:(data.videos||[])).filter(function(v){return v&&v.url&&isFb(v.url);});
  videos.sort(function(a,b){return String(b.date||'').localeCompare(String(a.date||''));});
  if(!videos.length){if(grid)grid.innerHTML='<p class="empty">Pehli video jald aa rahi hai.</p>';return;}
  if(grid){grid.innerHTML='';videos.forEach(function(v){grid.appendChild(makeCard(v));});}
  if(featured){featured.innerHTML='';featured.appendChild(makeCard(videos[0]));}
  var q=new URLSearchParams(location.search).get('q');
  if(q&&search){setSearch(true);search.value=q;search.dispatchEvent(new Event('input'));}
}).catch(function(){if(grid)grid.innerHTML='<p class="empty">Videos load nahi huin. <a href="https://www.facebook.com/fablenowstories/">Facebook page</a> par dekho.</p>';});
var sToggle=document.getElementById('search-toggle'),sForm=document.getElementById('search-form');
function setSearch(open){if(!search)return;search.hidden=!open;if(sForm)sForm.classList.toggle('open',open);
  if(sToggle){sToggle.setAttribute('aria-expanded',open?'true':'false');sToggle.setAttribute('aria-label',open?'Search band karo':'Search kholo');}
  if(open)search.focus();}
if(sToggle){sToggle.addEventListener('click',function(){setSearch(search.hidden);});}
if(search){search.addEventListener('keydown',function(e){if(e.key==='Escape'){search.value='';search.dispatchEvent(new Event('input'));setSearch(false);}});
search.addEventListener('input',function(){
  if(location.hash!=='#videos'&&search.value.trim()){history.replaceState(null,'','#videos');showView('videos');}
  var q=search.value.trim().toLowerCase(),shown=0;
  if(!grid)return;
  grid.querySelectorAll('.video-card').forEach(function(c){var hit=!q||c.dataset.title.indexOf(q)!==-1;c.style.display=hit?'':'none';if(hit)shown++;});
  var none=grid.querySelector('.video-none');
  if(!shown&&grid.querySelector('.video-card')){
    if(!none){none=document.createElement('p');none.className='empty video-none';none.textContent='Is naam ki video nahi mili.';grid.appendChild(none);}
    none.style.display='';
  }else if(none){none.style.display='none';}
});}
route();
})();
