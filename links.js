(()=>{
const tags=['github','devto','linkedin','reddit','newsletter','google','bing','duckduckgo','direct'];
let source=new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
let host='';try{host=new URL(document.referrer).hostname}catch{}
if(!tags.includes(source)){
 source=Object.entries({'github.com':'github','dev.to':'devto','linkedin.com':'linkedin','reddit.com':'reddit','google.com':'google','google.se':'google','bing.com':'bing','duckduckgo.com':'duckduckgo'}).find(([s])=>host===s||host.endsWith('.'+s))?.[1]||((host&&host!==location.hostname)?'referral':'direct')
}
function tag(){
 document.querySelectorAll('a[data-kit]').forEach(a=>{let u=new URL(a.href);u.search=new URLSearchParams({utm_source:source,utm_medium:'referral',utm_campaign:'on_call_drills',utm_content:a.dataset.kit});a.href=u.href});
 document.querySelectorAll('a[href*=".html"]').forEach(a=>{const u=new URL(a.href);if(u.origin===location.origin&&source!=='direct'){u.searchParams.set('utm_source',source);a.href=u.href}})
}
tag();const stage=document.getElementById('stage');if(stage)new MutationObserver(tag).observe(stage,{childList:true});
})();

const shareButton=document.getElementById('share');
if(shareButton)shareButton.onclick=async()=>{
 const url=document.querySelector('link[rel=canonical]').href+'#drill';
 try{await navigator.clipboard.writeText(url);document.getElementById('notice').textContent=' Link copied'}
 catch{document.getElementById('notice').textContent=' '+url}
};
