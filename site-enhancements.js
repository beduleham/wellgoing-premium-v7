/* Shared, locale-aware indication of links that open a new tab. */
(()=>{const note=document.documentElement.lang==='en'?'Opens in a new tab':'새 탭에서 열림';document.querySelectorAll('a[target="_blank"]').forEach(link=>{link.rel='noopener noreferrer';link.title=note;if(link.querySelector('.external-context'))return;const span=document.createElement('span');span.className='external-context';span.textContent=' ('+note+')';link.append(span);const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('class','external-icon');icon.setAttribute('viewBox','0 0 20 20');icon.setAttribute('aria-hidden','true');icon.innerHTML='<rect x="7" y="3" width="10" height="10" rx="1.5"/><path d="M4 7H3v10h10v-1"/>';link.append(icon);});})();
/* Enhance source-linked press readers into accessible native modal dialogs. */
(()=>{
  if(typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal)return;
  document.querySelectorAll('section.press-reader').forEach(section=>{
    const dialog=document.createElement('dialog');
    for(const attr of section.attributes)dialog.setAttribute(attr.name,attr.value);
    dialog.append(...section.childNodes);section.replaceWith(dialog);
    const close=dialog.querySelector('[data-press-close]');close.hidden=false;
    let opener=null;
    document.querySelectorAll('[data-press-open="'+dialog.id+'"]').forEach(link=>{
      link.addEventListener('click',event=>{
        event.preventDefault();opener=link;dialog.showModal();dialog.scrollTop=0;
        document.body.classList.add('press-open');close.focus();
      });
    });
    close.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',event=>{
      if(event.target!==dialog)return;
      const box=dialog.getBoundingClientRect();
      if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dialog.close();
    });
    dialog.addEventListener('close',()=>{document.body.classList.remove('press-open');opener?.focus();});
    if(location.hash==='#'+dialog.id){dialog.showModal();document.body.classList.add('press-open');close.focus();}
  });
})();

/* Keep the compact brand section navigation in sync with the reading position. */
(()=>{const links=[...document.querySelectorAll('.section-links a[href^="#"]')];if(!links.length||!('IntersectionObserver' in window))return;const sections=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);const update=()=>{let active=sections[0];for(const section of sections){if(section.getBoundingClientRect().top<=180)active=section;}links.forEach(a=>{if(a.hash==='#'+active.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});};const observer=new IntersectionObserver(update,{rootMargin:'-88px 0px -60% 0px',threshold:0});sections.forEach(section=>observer.observe(section));links.forEach(a=>a.addEventListener('click',()=>{links.forEach(other=>other.removeAttribute('aria-current'));a.setAttribute('aria-current','location');}));update();})();
