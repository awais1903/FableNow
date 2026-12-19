(function(){'use strict';
var v=window.FABLENOW_VIDEO||{},slug=v.slug||'video';
var player=document.getElementById('watch-player'),play=document.getElementById('watch-play');
function load(){if(!player||player.dataset.loaded)return;player.dataset.loaded='1';
 player.innerHTML='<iframe src="'+player.dataset.embed+'&autoplay=true" title="'+(v.title||'FableNow video').replace(/"/g,'')+'" allowfullscreen="true" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"></iframe>';}
if(play)play.addEventListener('click',load);
/* honest local engagement: this device only, labelled on page */
function get(k,d){try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}}
function set(k,x){try{localStorage.setItem(k,JSON.stringify(x));}catch(e){}}
var views=get('fn_views',{}),seen=get('fn_seen',{});
if(!seen[slug]){seen[slug]=1;views[slug]=(views[slug]||0)+1;set('fn_seen',seen);set('fn_views',views);}
var sv=document.getElementById('site-views');if(sv)sv.textContent=(views[slug]||0)+' site views (is device par)';
var likes=get('fn_likes',{}),btn=document.getElementById('like-btn'),lc=document.getElementById('like-count');
function paint(){if(lc)lc.textContent=likes[slug]?'1':'';if(btn)btn.setAttribute('aria-pressed',likes[slug]?'true':'false');}
paint();
if(btn)btn.addEventListener('click',function(){likes[slug]=!likes[slug];set('fn_likes',likes);paint();});
var share=document.getElementById('share-btn'),copy=document.getElementById('copy-btn');
if(share)share.addEventListener('click',function(){
 if(navigator.share)navigator.share({title:v.title||'FableNow',url:location.href}).catch(function(){});
 else if(copy)copy.click();});
if(copy)copy.addEventListener('click',function(){
 function done(){copy.textContent='Link Copy Ho Gaya';setTimeout(function(){copy.textContent='Copy Link';},2000);}
 if(navigator.clipboard)navigator.clipboard.writeText(location.href).then(done).catch(done);else done();});
})();
