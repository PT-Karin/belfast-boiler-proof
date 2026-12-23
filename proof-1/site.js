{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const PAGE=location.pathname.split('/').pop();
const app=$('#app'),note=$('#note');
let io,noteT,typed={};
const say=t=>{note.textContent=t;note.className='on';clearTimeout(noteT);noteT=setTimeout(()=>note.className='',3200)};

function mount(){
  const hd=$('.hd',app),bar=$('.bar',app),form=$('.fm',app),menu=$('[data-if=open]',app),burger=$('.hb',app);
  let open=false,formSeen=false;
  const toggles=$$('[aria-controls=menu]',app);
  const setOpen=v=>{open=v;menu.hidden=!v;toggles.forEach(b=>b.setAttribute('aria-expanded',v));burger.setAttribute('aria-label',v?'Close menu':'Open menu');bar.classList.toggle('off',v||formSeen)};
  setOpen(false);
  toggles.forEach(b=>b.addEventListener('click',()=>setOpen(!open)));
  hd.addEventListener('keydown',e=>{if(e.key==='Escape'&&open){setOpen(false);toggles.find(b=>b.offsetParent)?.focus()}});
  app.closeMenu=e=>{if(open&&!hd.contains(e.target))setOpen(false)};
  $$('a',menu).forEach(a=>a.addEventListener('click',()=>setOpen(false)));
  const mark=$('[data-ref=markRef]',app);
  io=new IntersectionObserver(es=>es.forEach(x=>{
    if(x.target===mark)hd.classList.toggle('stuck',!x.isIntersecting&&x.boundingClientRect.top<0);
    else{formSeen=x.isIntersecting;bar.classList.toggle('off',open||formSeen)}
  }));
  io.observe(mark);io.observe(form);

  // Reviews
  const R=REVIEWS,q=$('.q',app),rv=$('.rv',app),box=$('[data-cls=qCls]',app),dots=$$('.dt',app);
  let i=0,turn=0;
  const show=n=>{i=(n+R.length)%R.length;turn++;
    $('[data-t=quote]',app).textContent=R[i].t;$('[data-t=who]',app).textContent=R[i].n;$('[data-t=when]',app).textContent=R[i].d;
    box.className=turn%2?'qa':'qb';
    dots.forEach((d,k)=>{d.setAttribute('aria-current',k===i);d.firstElementChild.style.background=k===i?'#042971':'#6B7688'})};
  dots.forEach((d,k)=>d.addEventListener('click',()=>show(k)));
  $('[data-on=prev]',app).addEventListener('click',()=>show(i-1));
  $('[data-on=next]',app).addEventListener('click',()=>show(i+1));
  rv.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)});
  let sx,sy;
  q.addEventListener('touchstart',e=>{sx=e.changedTouches[0].clientX;sy=e.changedTouches[0].clientY},{passive:true});
  q.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))show(dx<0?i+1:i-1)});

  // Booking form. It is a mockup, so nothing is sent.
  const f=$('form',app),val=n=>f.elements[n].value.trim();
  const err=(n,m)=>{const w=$('[data-if="err.'+n+'"]',app);w.hidden=!m;$('[data-t="err.'+n+'"]',w).textContent=m;f.elements[n].setAttribute('aria-invalid',!!m)};
  ['name','phone','postcode'].forEach(n=>err(n,''));
  const state=v=>{$('[data-if=asking]',app).hidden=v;$('[data-if=sent]',app).hidden=!v};
  state(false);
  Object.entries(typed).forEach(([k,v])=>{if(f.elements[k])f.elements[k].value=v});
  f.noValidate=true;
  f.addEventListener('input',e=>{typed[e.target.name]=e.target.value;if(['name','phone','postcode'].includes(e.target.name))err(e.target.name,'');});
  f.addEventListener('submit',e=>{e.preventDefault();
    const tel=val('phone').replace(/[\s()-]/g,''),pc=val('postcode').replace(/\s/g,'');
    const m={name:val('name')?'':'Enter your name',
      phone:!tel?'Enter your phone number':/^(\+|00)?\d{10,14}$/.test(tel)?'':'Check the phone number',
      postcode:!pc?'Enter your postcode':/^[a-z]{1,2}\d[a-z\d]?\d[a-z]{2}$/i.test(pc)?'':'Check the postcode, such as BT15 1BA'};
    Object.entries(m).forEach(([n,t])=>err(n,t));
    const first=Object.keys(m).find(n=>m[n]);
    if(first){f.elements[first].focus();return}
    $('[data-t=sentName]',app).textContent=val('name').split(/\s+/)[0];
    typed={};f.reset();state(true);say('This is a proof, so nothing has been sent.');$('[data-ref=okRef]',app).focus({preventScroll:true})});
  $('[data-on=again]',app).addEventListener('click',()=>state(false));

}
document.addEventListener('pointerdown',e=>app.closeMenu?.(e));
app.addEventListener('click',e=>{
  const a=e.target.closest('a');if(!a)return;
  const h=a.getAttribute('href');
  if(h==='#'){e.preventDefault();say('This page is not part of the proof yet.')}
  else if(h==='#visit'){e.preventDefault();$('#visit',app).scrollIntoView()}
  else if(h===PAGE){e.preventDefault();scrollTo(0,0)}
});
mount();
}
