/* Shared, locale-aware indication of links that open a new tab. */
(()=>{const note=document.documentElement.lang==='en'?'Opens in a new tab':'새 탭에서 열림';document.querySelectorAll('a[target="_blank"]').forEach(link=>{link.rel='noopener noreferrer';link.title=note;if(link.querySelector('.external-context'))return;const span=document.createElement('span');span.className='external-context';span.textContent=' ('+note+')';link.append(span);});})();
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
