// Keep native modal focus/inert behavior; only animate its visual entrance.
export function showModalFrom(element,trigger=document.activeElement){
 const source=trigger?.isConnected&&trigger!==document.body&&trigger.getClientRects().length?trigger.getBoundingClientRect():null;
 // StrictMode reopens same node; do not measure a previous entrance frame.
 element.getAnimations().forEach(animation=>animation.cancel());
 element.showModal();
 const bounds=element.getBoundingClientRect();
 element.style.transformOrigin=source?`${source.x+source.width/2-bounds.x}px ${source.y+source.height/2-bounds.y}px`:'center';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(!reduced.matches){
  const animation=element.animate([{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:250,easing:'ease-out'});
  const stop=()=>{if(reduced.matches)animation.cancel();};
  reduced.addEventListener('change',stop);
  const cleanup=()=>reduced.removeEventListener('change',stop);
  animation.finished.then(cleanup,cleanup);
 }
}
