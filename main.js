  document.getElementById('yr').textContent=new Date().getFullYear();
  // Mobile menu
  const menuBtn=document.querySelector('.menu-btn'), menu=document.querySelector('nav ul');
  menuBtn.addEventListener('click',()=>{const o=menu.classList.toggle('open');menuBtn.setAttribute('aria-expanded',o);menuBtn.textContent=o?'✕':'☰';});
  // Whole price card is clickable
  document.querySelectorAll('.price:not(.custom)').forEach(c=>{const l=c.querySelector('a.btn');if(l)c.addEventListener('click',e=>{if(!e.target.closest('a'))location.href=l.href;});});
  // Email links: copy the address too (mailto does nothing if no email app is set up)
  {const toast=document.createElement('div');toast.className='toast';toast.setAttribute('role','status');document.body.appendChild(toast);let tt;
   document.querySelectorAll('a[href^="mailto:"]').forEach(a=>a.addEventListener('click',()=>{
     const addr=a.getAttribute('href').slice(7).split('?')[0];
     const subj=new URLSearchParams(a.getAttribute('href').split('?')[1]||'').get('subject')||'Thumbnail order';
     const gmail='https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(addr)+'&su='+encodeURIComponent(subj);
     const done=ok=>{toast.innerHTML=(ok?'📋 Email copied: ':'📧 ')+'<span class="y">'+addr+'</span><small>Paste it into your email app, or <a href="'+gmail+'" target="_blank" rel="noopener">open Gmail</a>.</small>';
       toast.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('show'),7000);};
     if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(addr).then(()=>done(true),()=>done(false));else done(false);
   }));}
  // Slider fill + smooth number animation (shared)
  function fillRange(r){r.style.setProperty('--p',((r.value-r.min)/(r.max-r.min)*100)+'%');}
  document.querySelectorAll('input[type=range]').forEach(r=>{fillRange(r);r.addEventListener('input',()=>fillRange(r));});
  window.tweenNum=function(el,to,suffix){
    suffix=suffix||'';const from=parseFloat(el.dataset.v||el.textContent)||0;el.dataset.v=to;
    if(from===to||matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent=to+suffix;return;}
    cancelAnimationFrame(el._raf);const t0=performance.now(),d=260;
    const step=t=>{const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);el.textContent=Math.round(from+(to-from)*e)+suffix;if(k<1)el._raf=requestAnimationFrame(step);};
    el._raf=requestAnimationFrame(step);
    el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump');
  };
  // Custom order slider on price cards
  {const T=[[50,2.8],[25,3],[10,3.2],[5,3.6],[3,4],[1,5]], ea=n=>T.find(t=>n>=t[0])[1];
   document.querySelectorAll('.price.custom').forEach(c=>{
     const r=c.querySelector('.qty-range');
     const u=()=>{const n=+r.value,e=ea(n);c.querySelector('.qty-num').innerHTML='<b>'+n+'</b> thumbnail'+(n>1?'s':'');
       tweenNum(c.querySelector('.qty-total'),Math.round(n*e));c.querySelector('.qty-each').textContent=e.toFixed(2).replace(/\.00$/,'')+'€ each';
       c.querySelector('.qty-link').href='order.html?pkg=Custom&qty='+n;};
     r.addEventListener('input',u);u();});}
  // Reveal on scroll
  document.querySelectorAll('.price,.step,.extras li').forEach(el=>el.classList.add('reveal'));
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
    document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
  }else document.querySelectorAll('.reveal').forEach(el=>el.classList.add('in'));
  // Carousel: auto-scroll, loops, pauses on hover/touch, drag + arrows
  document.querySelectorAll('.carousel').forEach(car=>{
    const view=car.querySelector('.car-view'), track=car.querySelector('.car-track');
    track.innerHTML+=track.innerHTML; // duplicate for a seamless loop
    track.querySelectorAll('.thumb').forEach((t,i)=>{if(i>=track.children.length/2){t.setAttribute('aria-hidden','true');}});
    const half=()=>track.scrollWidth/2;
    let paused=false, speed=matchMedia('(prefers-reduced-motion: reduce)').matches?0:0.45, pos=0, last=performance.now();
    const wrap=()=>{if(view.scrollLeft>=half())view.scrollLeft-=half();else if(view.scrollLeft<=0)view.scrollLeft+=half();};
    function tick(t){const dt=Math.min(50,t-last);last=t;if(!paused&&speed){pos+=speed*dt/16;if(pos>=1){view.scrollLeft+=Math.floor(pos);pos-=Math.floor(pos);wrap();}}requestAnimationFrame(tick);}
    requestAnimationFrame(t=>{last=t;view.scrollLeft=1;requestAnimationFrame(tick);});
    car.addEventListener('mouseenter',()=>paused=true); car.addEventListener('mouseleave',()=>paused=false);
    view.addEventListener('touchstart',()=>paused=true,{passive:true}); view.addEventListener('touchend',()=>setTimeout(()=>paused=false,2500));
    view.addEventListener('scroll',wrap,{passive:true});
    const step=()=>track.querySelector('.thumb').offsetWidth+22;
    car.querySelector('.prev').addEventListener('click',()=>{wrap();view.scrollBy({left:-step(),behavior:'smooth'});});
    car.querySelector('.next').addEventListener('click',()=>{wrap();view.scrollBy({left:step(),behavior:'smooth'});});
    // mouse drag
    let down=false,sx=0,sl=0,moved=false;
    view.addEventListener('mousedown',e=>{down=true;moved=false;sx=e.pageX;sl=view.scrollLeft;view.classList.add('drag');});
    addEventListener('mouseup',()=>{down=false;view.classList.remove('drag');});
    view.addEventListener('mousemove',e=>{if(!down)return;const d=e.pageX-sx;if(Math.abs(d)>5)moved=true;view.scrollLeft=sl-d;});
    view.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false;}},true);
  });
if(document.getElementById("orderForm")){
  const form=document.getElementById('orderForm'), msg=document.getElementById('thanks'), btn=document.getElementById('sendBtn');
  function show(text,ok){msg.textContent=text;msg.style.borderColor=ok?'var(--yellow)':'var(--red)';msg.classList.add('show');msg.scrollIntoView({behavior:'smooth',block:'center'});}
  // Pricing (shared with the Prices page)
  const TIERS=[[50,2.8],[25,3],[10,3.2],[5,3.6],[3,4],[1,5]];
  const each=n=>TIERS.find(t=>n>=t[0])[1];
  const priceFor=n=>Math.round(n*each(n));
  const money=v=>(Math.round(v*100)/100).toFixed(2).replace(/\.00$/,'')+'€';
  const firstBox=document.getElementById('firstBox');
  // Shorts covers: cheaper in bulk
  const shortsEach=q=>q>=50?2:q>=25?2.2:q>=10?2.5:3;
  const shortsPrice=q=>Math.round(q*shortsEach(q));
  // Package, custom amount and total
  const qty=document.getElementById('qty'), qtyOut=document.getElementById('qtyOut'), customBox=document.getElementById('customBox');
  function update(){
    const r=form.querySelector('input[name="Package"]:checked');
    customBox.hidden=!(r&&r.value==='Custom');
    qtyOut.textContent=qty.value;
    const box=document.getElementById('total');
    const starter=!!(r&&r.dataset.qty==='starter');
    document.getElementById('starterNote').hidden=!starter;
    // Channel art (profile picture + banner are already in the Starter Pack)
    const picked=[];let art=0;
    form.querySelectorAll('input.art').forEach(c=>{
      const incl=starter&&(c.dataset.key==='pfp'||c.dataset.key==='banner');
      c.disabled=incl;if(incl)c.checked=false;c.closest('label').classList.toggle('incl',incl);
      if(c.checked){const q=c.dataset.key==='shorts'?Math.min(100,Math.max(1,parseInt(shortsQty.value)||1)):1;art+=c.dataset.key==='shorts'?shortsPrice(q):q*+c.dataset.price;picked.push((q>1?q+'x ':'')+c.dataset.name+(c.dataset.key==='shorts'?' ('+money(shortsEach(q))+' each = '+shortsPrice(q)+'€)':''));}
    });
    {const sc=form.querySelector('input.art[data-key=shorts]'),se=document.getElementById('shortsEach'),q=Math.min(100,Math.max(1,parseInt(shortsQty.value)||1));
     se.hidden=!sc.checked;se.innerHTML='📱 '+q+' Shorts cover'+(q>1?'s':'')+' × <b>'+money(shortsEach(q))+' each</b> = <b>'+shortsPrice(q)+'€</b>'+(q<50?' <small>· '+(q<10?'10+ → 2.50€':q<25?'25+ → 2.20€':'50+ → 2€')+' each</small>':'');}
    document.getElementById('hArt').value=picked.length?picked.join(', '):'none';
    if(!r&&!picked.length){box.hidden=true;return;}
    const n=!r?0:starter?3:r.dataset.qty==='custom'?+qty.value:+r.dataset.qty;
    const thumbs=starter?20:(n?priceFor(n):0), base=thumbs+art, fin=firstBox.checked&&base>2?base-2:base;
    box.hidden=false;
    document.getElementById('totalOld').textContent=fin<base?base+'€':'';
    (window.tweenNum?tweenNum(document.getElementById('totalNew'),fin,'€'):document.getElementById('totalNew').textContent=fin+'€');
    const parts=[];if(n)parts.push(n+' thumbnail'+(n>1?'s':''));if(starter)parts.push('profile picture','banner');parts.push(...picked.map(x=>x.toLowerCase()));
    document.getElementById('totalEach').textContent=parts.length>1||n>1?'('+parts.join(' + ')+')':'';
    document.getElementById('hQty').value=n;
    document.getElementById('hTotal').value=fin+'€'+(fin<base?' (first order -2€, normal '+base+'€)':'');
    document.getElementById('hFirst').value=firstBox.checked?'YES (-2€)':'NO';
  }
  const shortsQty=document.getElementById('shortsQty');
  shortsQty.addEventListener('input',()=>{if(+shortsQty.value>100)shortsQty.value=100;shortsQty.closest('label').querySelector('input.art').checked=true;update();});
  shortsQty.addEventListener('change',()=>{const v=parseInt(shortsQty.value);shortsQty.value=isNaN(v)||v<1?1:Math.min(100,v);update();});
  form.addEventListener('change',update); qty.addEventListener('input',update);
  // Package chosen on the Prices page (order.html?pkg=...&qty=...)
  const qp=new URLSearchParams(location.search), pkg=qp.get('pkg');
  if(pkg){const r=form.querySelector('input[name="Package"][value="'+CSS.escape(pkg)+'"]');if(r)r.checked=true;}
  const artKey=qp.get('art');if(artKey){const c=form.querySelector('input.art[data-key="'+CSS.escape(artKey)+'"]');if(c)c.checked=true;}
  if(qp.get('qty')){const q=Math.min(100,Math.max(1,parseInt(qp.get('qty'))||20));qty.value=q;qty.dispatchEvent(new Event('input'));}
  update();
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    update();
    const pk=form.querySelector('input[name="Package"]:checked');
    if(pk&&pk.value==='None'&&!form.querySelector('input.art:checked')){show("👉 Pick at least one thing: thumbnails or channel art.",false);return;}
    btn.disabled=true; btn.textContent='Sending...';
    try{
      const res=await fetch(form.action,{method:'POST',headers:{'Accept':'application/json'},body:new FormData(form)});
      const data=await res.json();
      if(res.ok&&data.success){form.reset();qty.dispatchEvent(new Event('input'));update();show("✅ Thanks! Your order was sent. I'll get back to you within 24 hours.",true);}
      else{show("❌ Something went wrong. Please try again, or email me at thethumbnaildesigneryt@gmail.com",false);}
    }catch(err){show("❌ Couldn't send the order. Check your internet and try again, or email me at thethumbnaildesigneryt@gmail.com",false);}
    btn.disabled=false; btn.textContent='Send order';
  });
}
if(document.getElementById("lb")){
  const lb=document.getElementById('lb'), lbImg=lb.querySelector('img');
  document.querySelectorAll('.thumb').forEach(t=>t.addEventListener('click',()=>{
    const i=t.querySelector('img'); lbImg.src=i.src; lbImg.alt=i.alt; lb.classList.add('open');
  }));
  lb.addEventListener('click',()=>lb.classList.remove('open'));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')lb.classList.remove('open')});
}
if(document.getElementById("webForm")){
  const form=document.getElementById('webForm'), msg=document.getElementById('thanks'), btn=document.getElementById('sendBtn');
  function show(text,ok){msg.textContent=text;msg.style.borderColor=ok?'var(--yellow)':'var(--red)';msg.classList.add('show');msg.scrollIntoView({behavior:'smooth',block:'center'});}
  // Website type chosen from a price card (websites.html?type=...#request)
  const t=new URLSearchParams(location.search).get('type');
  if(t){const r=form.querySelector('input[name="Website type"][value="'+CSS.escape(t)+'"]');if(r)r.checked=true;}
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    btn.disabled=true; btn.textContent='Sending...';
    try{
      const res=await fetch(form.action,{method:'POST',headers:{'Accept':'application/json'},body:new FormData(form)});
      const data=await res.json();
      if(res.ok&&data.success){form.reset();show("✅ Thanks! Your request was sent. I'll get back to you within 24 hours.",true);}
      else{show("❌ Something went wrong. Please try again, or email me at thethumbnaildesigneryt@gmail.com",false);}
    }catch(err){show("❌ Couldn't send the request. Check your internet and try again, or email me at thethumbnaildesigneryt@gmail.com",false);}
    btn.disabled=false; btn.textContent='Send request';
  });
}
