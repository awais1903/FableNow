(function(){'use strict';
var body=document.body,slug=body.getAttribute('data-slug')||'video',title=body.getAttribute('data-title')||'FableNow video';
var player=document.getElementById('watch-player'),play=document.getElementById('watch-play');
function load(){if(!player||player.dataset.loaded)return;player.dataset.loaded='1';
 var f=document.createElement('iframe');f.src=player.dataset.embed+'&autoplay=true';f.title=title;f.allowFullscreen=true;
 f.setAttribute('allow','autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share');
 player.innerHTML='';player.appendChild(f);}
if(play)play.addEventListener('click',load);
/* description: clamp to 2 lines, toggle only when it is actually cut off */
var box=document.getElementById('desc-box'),txt=document.getElementById('desc-text'),tog=document.getElementById('desc-toggle');
if(box&&txt&&tog){if(txt.scrollHeight>txt.clientHeight+2)tog.hidden=false;
 tog.addEventListener('click',function(){var o=box.classList.toggle('open');tog.textContent=o?'Kam dikhao':'Aur dikhao';});}
/* honest local count: this device only, labelled on the page */
function get(k,d){try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}}
function set(k,x){try{localStorage.setItem(k,JSON.stringify(x));}catch(e){}}
var views=get('fn_views',{}),seen=get('fn_seen',{});
if(!seen[slug]){seen[slug]=1;views[slug]=(views[slug]||0)+1;set('fn_seen',seen);set('fn_views',views);}
var sv=document.getElementById('site-views');if(sv&&views[slug]>1)sv.textContent='Is device par '+views[slug]+' baar dekhi.';
var share=document.getElementById('share-btn'),copy=document.getElementById('copy-btn');
if(share)share.addEventListener('click',function(){
 if(navigator.share)navigator.share({title:title,url:location.href}).catch(function(){});
 else if(copy)copy.click();});
if(copy)copy.addEventListener('click',function(){
 function done(){copy.textContent='Link copy ho gaya';setTimeout(function(){copy.textContent='Link copy karo';},2000);}
 if(navigator.clipboard)navigator.clipboard.writeText(location.href).then(done).catch(done);else done();});
})();
