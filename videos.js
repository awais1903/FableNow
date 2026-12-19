(function(){
var grid=document.getElementById('video-grid');if(!grid)return;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function isFb(u){try{var x=new URL(u);return/(^|\.)facebook\.com$/.test(x.hostname)||x.hostname==='fb.watch';}catch(e){return false;}}
var modal=document.createElement('div');modal.className='video-modal';modal.hidden=true;
modal.innerHTML='<div class="video-modal-backdrop" data-close></div><div class="video-modal-box" role="dialog" aria-modal="true" aria-label="Video player"><button class="video-modal-close" data-close aria-label="Band karo">&times;</button><div class="video-modal-frame"></div><p class="video-modal-title"></p></div>';
document.body.appendChild(modal);
var frame=modal.querySelector('.video-modal-frame'),title=modal.querySelector('.video-modal-title');
function open(v){title.textContent=v.title||'FableNow video';frame.innerHTML='<iframe src="https://www.facebook.com/plugins/video.php?href='+encodeURIComponent(v.url)+'&show_text=false&width=1280&autoplay=true" title="'+esc(v.title||'FableNow video')+'" allowfullscreen="true" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"></iframe>';modal.hidden=false;document.body.style.overflow='hidden';}
function close(){modal.hidden=true;frame.innerHTML='';document.body.style.overflow='';}
modal.addEventListener('click',function(e){if(e.target.hasAttribute('data-close'))close();});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!modal.hidden)close();});
fetch('/videos.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(data){
var videos=(Array.isArray(data)?data:(data.videos||[])).filter(function(v){return v&&v.url&&isFb(v.url);});
videos.sort(function(a,b){return String(b.date||'').localeCompare(String(a.date||''));});
if(!videos.length){grid.innerHTML='<p class="empty">Pehli video jald aa rahi hai.</p>';return;}
grid.innerHTML='';
videos.forEach(function(v){
var card=document.createElement('article');card.className='video-card';card.dataset.title=(v.title||'').toLowerCase();
card.innerHTML='<button class="video-thumb" type="button" aria-label="Play: '+esc(v.title||'FableNow video')+'"><img src="'+esc(v.thumbnail||'/assets/storyteller.jpg')+'" alt="'+esc(v.title||'FableNow video')+'" loading="lazy"><span class="play-btn" aria-hidden="true"></span></button><h2>'+esc(v.title||'FableNow video')+'</h2>';
card.querySelector('.video-thumb').addEventListener('click',function(){open(v);});
grid.appendChild(card);});
var q=new URLSearchParams(location.search).get('q');var s=document.getElementById('video-search');
if(q&&s){s.value=q;s.dispatchEvent(new Event('input'));}
}).catch(function(){grid.innerHTML='<p class="empty">Videos load nahi huin. Facebook page par dekho.</p>';});
var search=document.getElementById('video-search');
if(search){search.addEventListener('input',function(){var q=search.value.trim().toLowerCase(),shown=0;
grid.querySelectorAll('.video-card').forEach(function(c){var hit=!q||c.dataset.title.indexOf(q)!==-1;c.style.display=hit?'':'none';if(hit)shown++;});
var none=grid.querySelector('.video-none');
if(!shown&&grid.querySelector('.video-card')){if(!none){none=document.createElement('p');none.className='empty video-none';none.textContent='Is naam ki video nahi mili.';grid.appendChild(none);}none.style.display='';}
else if(none){none.style.display='none';}});}
})();
