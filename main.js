  document.getElementById('yr').textContent=new Date().getFullYear();
  // Mobile menu
  const menuBtn=document.querySelector('.menu-btn'), menu=document.querySelector('nav ul');
  menuBtn.addEventListener('click',()=>{const o=menu.classList.toggle('open');menuBtn.setAttribute('aria-expanded',o);menuBtn.textContent=o?'✕':'☰';});
  // Whole price card is clickable
  document.querySelectorAll('.price').forEach(c=>{const l=c.querySelector('a.btn');if(l)c.addEventListener('click',e=>{if(!e.target.closest('a'))location.href=l.href;});});
  // Reveal on scroll
  document.querySelectorAll('.price,.step,.extras li').forEach(el=>el.classList.add('reveal'));
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
    document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
  }else document.querySelectorAll('.reveal').forEach(el=>el.classList.add('in'));
if(document.getElementById("orderForm")){
  const form=document.getElementById('orderForm'), msg=document.getElementById('thanks'), btn=document.getElementById('sendBtn');
  function show(text,ok){msg.textContent=text;msg.style.borderColor=ok?'var(--yellow)':'var(--red)';msg.classList.add('show');msg.scrollIntoView({behavior:'smooth',block:'center'});}
  // First order check
  const KEY='td_first_order', firstRadio=document.getElementById('firstRadio');
  const norm=u=>(u||'').trim().toLowerCase().replace(/^https?:\/\//,'').replace(/^(www\.|m\.)/,'').split(/[?#]/)[0].replace(/\/+$/,'');
  function getUsed(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return []}}
  function saveUsed(ch){try{const l=getUsed();if(!l.includes(ch))l.push(ch);localStorage.setItem(KEY,JSON.stringify(l))}catch(e){}}
  function lockFirst(){
    if(!getUsed().length)return;
    firstRadio.disabled=true; firstRadio.checked=false;
    document.getElementById('firstLbl').classList.add('used');
    document.getElementById('firstUsed').style.display='inline';
  }
  lockFirst();
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const isFirst=firstRadio.checked, ch=norm(form.elements['Channel'].value);
    if(isFirst&&getUsed().length){show("ℹ️ You have already used the first order price. Please choose another package.",false);return;}
    btn.disabled=true; btn.textContent='Sending...';
    try{
      const res=await fetch(form.action,{method:'POST',headers:{'Accept':'application/json'},body:new FormData(form)});
      const data=await res.json();
      if(res.ok&&data.success){if(isFirst)saveUsed(ch);form.reset();lockFirst();show("✅ Thanks! Your order was sent. I'll get back to you within 24 hours.",true);}
      else{show("❌ Something went wrong. Please try again, or email me at thethumbnaildesigneryt@gmail.com",false);}
    }catch(err){show("❌ Couldn't send the order. Check your internet and try again, or email me at thethumbnaildesigneryt@gmail.com",false);}
    btn.disabled=false; btn.textContent='Send order';
  });
  // Package chosen on the Prices page (index.html?pkg=...#order)
  const pkg=new URLSearchParams(location.search).get('pkg');
  if(pkg){const r=form.querySelector('input[name="Package"][value="'+CSS.escape(pkg)+'"]');if(r&&!r.disabled)r.checked=true;}
}
if(document.getElementById("lb")){
  const lb=document.getElementById('lb'), lbImg=lb.querySelector('img');
  document.querySelectorAll('.thumb').forEach(t=>t.addEventListener('click',()=>{
    const i=t.querySelector('img'); lbImg.src=i.src; lbImg.alt=i.alt; lb.classList.add('open');
  }));
  lb.addEventListener('click',()=>lb.classList.remove('open'));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')lb.classList.remove('open')});
}
