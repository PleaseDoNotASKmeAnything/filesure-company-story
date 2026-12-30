// Runs before React hydration so the carousel also rotates on a static page load.
export const storyCarouselInit = `(function(){
  var initialized=false;
  function init(){
    var root=document.querySelector('.brief-carousel');
    if(!root||initialized)return;
    var radios=Array.from(root.querySelectorAll('.brief-radio'));
    var pause=root.querySelector('#brief-pause');
    if(radios.length<2||!pause)return;
    initialized=true;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)pause.checked=true;
    var timer;
    function schedule(){
      window.clearTimeout(timer);
      if(pause.checked||document.hidden)return;
      timer=window.setTimeout(function(){
        if(!root.isConnected)return;
        if(!document.querySelector('dialog[open]')){
          var current=radios.findIndex(function(radio){return radio.checked});
          radios[(current+1)%radios.length].checked=true;
        }
        schedule();
      },2500);
    }
    root.addEventListener('change',schedule);
    root.addEventListener('keydown',function(event){
      var arrow=event.target.closest('.brief-arrow');
      if(arrow&&(event.key==='Enter'||event.key===' ')){event.preventDefault();arrow.click()}
    });
    document.addEventListener('visibilitychange',schedule);
    schedule();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();`;
