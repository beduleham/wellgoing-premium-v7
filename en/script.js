(()=>{
 'use strict';
 const $=(q,el=document)=>el.querySelector(q);
 const $$=(q,el=document)=>Array.from(el.querySelectorAll(q));
 const content=window.WELLGOING_CONTENT||{};
 // Editable copy strings
 $$('[data-copy]').forEach(el=>{
   const raw=content[el.dataset.copy];if(typeof raw==='string'){
     el.textContent=raw;el.style.whiteSpace='pre-line';
   }
 });
 // Mobile navigation has one owner so close/focus behavior is identical on every page.
 const toggle=$('#navToggle'),mobile=$('#mobileNav');
 if(toggle&&mobile){
   const links=()=>$$('a[href]',mobile);
   function navClose(refocus=false){
     mobile.hidden=true;
     toggle.setAttribute('aria-expanded','false');
     toggle.setAttribute('aria-label','Open menu');
     document.body.classList.remove('menu-open');
     if(refocus)toggle.focus();
   }
   function navOpen(){
     mobile.hidden=false;
     mobile.scrollTop=0;
     toggle.setAttribute('aria-expanded','true');
     toggle.setAttribute('aria-label','Close menu');
     document.body.classList.add('menu-open');
     links()[0]?.focus();
   }
   toggle.addEventListener('click',()=>mobile.hidden?navOpen():navClose(true));
   links().forEach(link=>link.addEventListener('click',()=>navClose(true)));
   document.addEventListener('pointerdown',event=>{
     if(!mobile.hidden&&!mobile.contains(event.target)&&!toggle.contains(event.target))navClose();
   });
   document.addEventListener('keydown',event=>{
     if(event.key==='Escape'&&!mobile.hidden){event.preventDefault();navClose(true);}
   });
   function keepMenuFocus(event){
     if(event.key!=='Tab'||mobile.hidden)return;
     const items=links();if(!items.length)return;
     const active=document.activeElement,first=items[0],last=items[items.length-1];
     if(active===toggle){event.preventDefault();(event.shiftKey?last:first).focus();}
     else if((event.shiftKey&&active===first)||(!event.shiftKey&&active===last)){event.preventDefault();toggle.focus();}
   }
   mobile.addEventListener('keydown',keepMenuFocus);
   toggle.addEventListener('keydown',keepMenuFocus);
   window.addEventListener('resize',()=>{
     if(innerWidth>850&&!mobile.hidden){
       const focusWasInside=mobile.contains(document.activeElement)||document.activeElement===toggle;
       navClose();
       if(focusWasInside)($('.desktop-nav a[aria-current="page"]')||$('.desktop-nav a')||$('.logo'))?.focus();
     }
   },{passive:true});
 }
 // Scroll appearance
 if('IntersectionObserver' in window){let obs=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');obs.unobserve(e.target)}})},{threshold:.11,rootMargin:'0px 0px 30px 0px'});$$('.appear').forEach(el=>obs.observe(el));}
 else $$('.appear').forEach(el=>el.classList.add('in-view'));
 // The AI step examples are explanatory, not a real product screenshot.
 const steps=content.aiSteps||[];
 $$('[data-step]').forEach(button=>button.addEventListener('click',()=>{
   const i=Number(button.dataset.step),step=steps[i];if(!step)return;
   $$('[data-step]').forEach(b=>{let yes=b===button;b.classList.toggle('active',yes);b.setAttribute('aria-selected',String(yes))});
   $('#aiMockNo').textContent=`STEP ${String(i+1).padStart(2,'0')} / 05`;
   $('#aiMockTitle').textContent=step.title;$('#aiMockText').textContent=step.description;
 }));
 // Accessible product detail dialog
 const modal=$('#productModal'),close=$('#modalClose');
 const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function showProduct(type){const data=content.products?.[type];if(!data||!modal)return;
   $('#modalTitle').textContent=data.title;$('#modalKicker').textContent=data.kicker;$('#modalDescription').textContent=data.description;
   $('#modalVisual').innerHTML=`<img src="${esc(data.image)}" alt="${esc(data.imageAlt)}" />`;
   $('#modalSpecs').innerHTML=data.specs.map(([k,v])=>`<li><span>${esc(k)}</span><strong>${esc(v)}</strong></li>`).join('');
   $('#modalDisclaimer').textContent=data.note;
   const action=$('#modalAction');action.href=data.href;action.textContent=data.action;
   if(data.href.startsWith('https:')){action.target='_blank';action.rel='noopener noreferrer'}else{action.removeAttribute('target');action.removeAttribute('rel')}
   if(typeof modal.showModal==='function')modal.showModal();else modal.setAttribute('open','');
 }
 $$('[data-modal]').forEach(b=>b.addEventListener('click',()=>showProduct(b.dataset.modal)));
 if(close)close.addEventListener('click',()=>modal.close());
 if(modal)modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
 // Active menu link state (not affecting links)
 const navLinks=$$('.desktop-nav a');
 if('IntersectionObserver' in window){const sectionObs=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting)navLinks.forEach(a=>a.classList.toggle('current',a.hash==='#'+e.target.id));
 }),{rootMargin:'-28% 0px -65% 0px'});
 ['brand','products','ai-care','partnership'].forEach(id=>{const el=document.getElementById(id);if(el)sectionObs.observe(el)});}
})();
