(function(){
var bundle=document.body.dataset.mode==='bundle',main=document.getElementById('main'),IM=window.IMGS||{};
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
function fix(root){if(!bundle)return;root.querySelectorAll('[src^="@IMG"],[data-src^="@IMG"],[data-img^="@IMG"]').forEach(function(el){['src','data-src','data-img'].forEach(function(a){var v=el.getAttribute(a);if(v&&v.indexOf('@IMG')===0)el.setAttribute(a,IM[v.replace(/@/g,'')]);});});}
fix(document);

/* ---------- заставка ---------- */
var intro=document.querySelector('.intro'),seen=false;
try{seen=sessionStorage.getItem('intro')==='1';}catch(e){}
function ready(){document.body.classList.add('ready');}
if(intro){
  if(seen||RM){intro.classList.add('gone');setTimeout(ready,50);}
  else{setTimeout(function(){intro.classList.add('out');setTimeout(ready,250);setTimeout(function(){intro.classList.add('gone');},1000);try{sessionStorage.setItem('intro','1');}catch(e){}},950);}
}else ready();

/* ---------- общий скролл ---------- */
var hdr=document.querySelector('.hdr'),prog=document.querySelector('.prog'),scrollers=[];
function onScroll(){
  var y=window.scrollY,h=document.documentElement.scrollHeight-innerHeight;
  hdr.classList.toggle('small',y>30);
  if(prog)prog.style.transform='scaleX('+(h>0?y/h:0)+')';
  for(var i=0;i<scrollers.length;i++)scrollers[i]();
}
var ticking=false;window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(function(){ticking=false;onScroll();});}},{passive:true});
window.addEventListener('resize',onScroll);

/* ---------- точки Брайля в первом экране ---------- */
var dotStop=null;
function dots(root){
  var cv=root.querySelector('canvas.dots');if(!cv||RM)return;
  var ctx=cv.getContext('2d'),dpr=Math.min(2,window.devicePixelRatio||1),W,H,mx=-999,my=-999,t0=performance.now(),alive=true,gap=26;
  function size(){var r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);}
  size();window.addEventListener('resize',size);
  var hero=cv.parentElement,lens=!!cv.closest('.hero6');
  hero.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;});
  hero.addEventListener('pointerleave',function(){mx=my=-999;});
  function frame(now){
    if(!alive)return;
    var t=(now-t0)/1000;ctx.clearRect(0,0,W,H);
    var auto=!fine;
    for(var y=gap/2;y<H;y+=gap){for(var x=gap/2;x<W;x+=gap){
      var fade=Math.min(1,Math.max(0,(x/W-.35)*2.2));if(fade<=0)continue;
      var d=Math.hypot(x-mx,y-my),k=Math.max(0,1-d/150);
      if(auto){var wv=Math.sin(x*.012+y*.008-t*1.6);k=Math.max(k,Math.max(0,wv)*.55);}
      if(lens&&k<=.05)continue;var r=1.6+k*3.4;
      ctx.beginPath();ctx.arc(x,y,r,0,6.283);
      ctx.fillStyle=k>.05?'rgba('+Math.round(20+229*k)+','+Math.round(20+209*k)+','+Math.round(20*(1-k))+','+(0.10+.75*k)*fade+')':'rgba(20,20,20,'+0.13*fade+')';
      ctx.fill();
    }}
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  dotStop=function(){alive=false;};
}

/* ---------- страница ---------- */
function initPage(root){
  if(dotStop){dotStop();dotStop=null;}
  scrollers=[];
  // появление
  var els=root.querySelectorAll('.rv');
  if('IntersectionObserver' in window&&!RM){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -10% 0px'});
    els.forEach(function(el){var sib=el.parentElement?[].indexOf.call(el.parentElement.children,el):0;el.style.transitionDelay=Math.min(sib,6)*70+'ms';io.observe(el);});
  }else els.forEach(function(el){el.classList.add('in');});
  // счётчики
  root.querySelectorAll('[data-count]').forEach(function(el){
    var to=+el.dataset.count,from=+el.dataset.from,pre=el.dataset.prefix||'';
    if(RM){return;}
    el.textContent=pre+from;
    var o=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;o.disconnect();var s=performance.now();
      (function step(n){var p=Math.min(1,(n-s)/1400),e=1-Math.pow(1-p,3);el.textContent=pre+Math.round(from+(to-from)*e);if(p<1)requestAnimationFrame(step);})(s);});
    o.observe(el);
  });
  dots(root);
  // параллакс мозаики
  var mos=root.querySelectorAll('.mosaic .mi img');
  if(mos.length&&!RM){scrollers.push(function(){var y=scrollY;mos.forEach(function(im,i){im.style.transform='scale(1.06) translateY('+(y*(0.04+i*0.03))+'px)';});});}
  // курсор-превью у списка продукции
  var pv=document.querySelector('.cursor-pv'),rows=root.querySelectorAll('.row[data-img]');
  if(pv&&rows.length&&fine&&!RM){
    var pimg=pv.querySelector('img'),tx=0,ty=0,cx=0,cy=0,run=false;
    function loop(){cx+=(tx-cx)*.18;cy+=(ty-cy)*.18;pv.style.left=cx+'px';pv.style.top=cy+'px';if(run)requestAnimationFrame(loop);}
    rows.forEach(function(r){
      r.addEventListener('mouseenter',function(e){pimg.src=r.dataset.img;pv.classList.add('on');if(!run){run=true;cx=tx=e.clientX+180;cy=ty=e.clientY;loop();}});
      r.addEventListener('mousemove',function(e){tx=e.clientX+180;ty=e.clientY;});
      r.addEventListener('mouseleave',function(){pv.classList.remove('on');});
    });
    root.querySelector('.rows').addEventListener('mouseleave',function(){run=false;});
  }
  // заливка текста
  var fill=root.querySelector('.fill');
  if(fill){var ws=fill.querySelectorAll('span');scrollers.push(function(){var r=fill.getBoundingClientRect(),p=(innerHeight*.85-r.top)/(r.height+innerHeight*.35);p=Math.max(0,Math.min(1,p));var n=Math.round(p*ws.length);for(var i=0;i<ws.length;i++)ws[i].classList.toggle('on',i<n);});}
  // горизонтальная галерея
  var hs=root.querySelector('.hsc');
  if(hs){var tr=hs.querySelector('.htrack'),bar=hs.querySelector('.hprog i'),cur=hs.querySelector('.hc-cur'),items=tr.children.length;
    scrollers.push(function(){if(innerWidth<=820)return;var r=hs.getBoundingClientRect(),total=hs.offsetHeight-innerHeight,p=Math.max(0,Math.min(1,-r.top/total));var max=tr.scrollWidth-innerWidth+64;tr.style.transform='translateX('+(-p*max)+'px)';bar.style.transform='scaleX('+p+')';cur.textContent=String(Math.min(items,1+Math.floor(p*items))).padStart(2,'0');});}
  // этапы работы
  var st=root.querySelectorAll('.steps.big li'),badge=root.querySelector('.hs-n');
  if(st.length){scrollers.push(function(){var c=innerHeight*.55,a=0;st.forEach(function(li,i){if(li.getBoundingClientRect().top<c)a=i;});st.forEach(function(li,i){li.classList.toggle('on',i===a);});if(badge)badge.textContent='0'+(a+1);});}
  onScroll();
}

/* ---------- галерея, увеличение, меню, форма ---------- */
var lb=document.querySelector('.lb'),lbi=lb.querySelector('img');
document.addEventListener('click',function(e){
  var z=e.target.closest('.zoom');if(z){lbi.src=z.dataset.src;lb.hidden=false;return;}
  if(e.target===lb||e.target.closest('.lbx')){lb.hidden=true;return;}
  var t=e.target.closest('.th');if(t){var g=t.closest('.gal'),m=g.querySelector('.main');m.dataset.src=t.dataset.src;var mi=m.querySelector('img');mi.style.opacity=0;setTimeout(function(){mi.src=t.dataset.src;mi.style.opacity=1;},150);g.querySelectorAll('.th').forEach(function(x){x.classList.toggle('on',x===t);});return;}
  var a=e.target.closest('a[data-anchor]');if(a){e.preventDefault();var el=document.getElementById(a.getAttribute('href').slice(1));if(el)window.scrollTo({top:el.getBoundingClientRect().top+scrollY-130,behavior:'smooth'});return;}
});
document.addEventListener('keydown',function(e){if(e.key==='Escape')lb.hidden=true;});
var bg=document.querySelector('.burger'),mm=document.querySelector('.mmenu');
bg.addEventListener('click',function(){mm.hidden=!mm.hidden;bg.setAttribute('aria-expanded',String(!mm.hidden));});
mm.addEventListener('click',function(e){if(e.target.closest('a')){mm.hidden=true;bg.setAttribute('aria-expanded','false');}});
window.sendForm=function(e){e.preventDefault();var f=e.target,via=(e.submitter&&e.submitter.dataset.via)||'mail',err=f.querySelector('.err');
  var v=function(n){return(f.elements[n].value||'').trim();};
  if(!v('phone')){err.textContent='Укажите телефон, чтобы мы могли ответить.';err.hidden=false;return false;}
  if(!f.elements.agree.checked){err.textContent='Отметьте согласие на обработку персональных данных.';err.hidden=false;return false;}
  err.hidden=true;var t='Здравствуйте! Сообщение с сайта.\n'+(v('name')?'Имя: '+v('name')+'\n':'')+'Телефон: '+v('phone')+'\n'+(v('org')?'Организация: '+v('org')+'\n':'')+(v('msg')?v('msg'):'');
  if(via==='wa')window.open('https://wa.me/79189312822?text='+encodeURIComponent(t),'_blank');else location.href='mailto:Taktilka@mail.ru?subject='+encodeURIComponent('Сообщение с сайта')+'&body='+encodeURIComponent(t);return false;};

if(!bundle){initPage(document);return;}

/* ---------- один файл: страницы без перезагрузки, с переходом ---------- */
var T={};document.querySelectorAll('template[data-route]').forEach(function(t){T[t.dataset.route]=t;});
var cur=null;
function show(route){
  main.innerHTML='';main.appendChild(T[route].content.cloneNode(true));fix(main);
  document.title=(window.TITLES||{})[route]||document.title;
  document.querySelectorAll('.menu a,.mmenu a').forEach(function(a){var r=(a.getAttribute('href')||'').replace('#/','');var sect=route;if(window.CATROUTES&&CATROUTES.indexOf(route)>=0)sect='produkciya';if(window.ARTROUTES&&ARTROUTES.indexOf(route)>=0)sect='stati';a.classList.toggle('on',!!r&&r===sect);});
  cur=route;window.scrollTo(0,0);initPage(main);
  requestAnimationFrame(function(){main.classList.remove('leave');});
}
function render(){var h=location.hash||'#/',route=h.indexOf('#/')===0?h.slice(2).split('?')[0]:'';if(!(route in T))route='';
  if(route===cur)return;
  if(cur===null||RM){show(route);return;}
  main.classList.add('leave');setTimeout(function(){show(route);},300);}
window.addEventListener('hashchange',render);render();
})();

/* v6: параллакс фото в манифесте и в первом экране */
(function(){var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;if(RM)return;var tk=false;function px(){tk=false;var vh=innerHeight;document.querySelectorAll('.stimg img').forEach(function(im){var r=im.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;var p=(r.top+r.height/2-vh/2)/vh;im.style.transform='translateY('+(-8-p*10)+'%)';});
var h=document.querySelector('.ready .hframe .himg');if(h){var y=Math.min(scrollY,900);h.style.transform='translateY('+(y*.18)+'px)';}}
addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(px);}},{passive:true});setInterval(px,1200);})();
