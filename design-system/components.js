/* WELLGOING 1.0.0 — scoped tabs and native dialogs, no dependencies. */
document.querySelectorAll('[data-wg-tabs]').forEach(group=>{
  const tabs=[...group.querySelectorAll('[role="tab"]')];
  function select(tab){tabs.forEach(item=>{const active=item===tab;item.setAttribute('aria-selected',String(active));item.tabIndex=active?0:-1;const panel=document.getElementById(item.getAttribute('aria-controls'));if(panel)panel.hidden=!active;});}
  tabs.forEach((tab,index)=>{tab.addEventListener('click',()=>select(tab));tab.addEventListener('keydown',event=>{let next=index;if(event.key==='ArrowRight')next=(index+1)%tabs.length;else if(event.key==='ArrowLeft')next=(index-1+tabs.length)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();tabs[next].focus();select(tabs[next]);});});
});
document.querySelectorAll('[data-wg-dialog]').forEach(opener=>{const dialog=document.getElementById(opener.dataset.wgDialog);if(!dialog)return;opener.addEventListener('click',()=>{dialog.showModal();dialog.addEventListener('close',()=>opener.focus(),{once:true});});});
document.querySelectorAll('[data-wg-close]').forEach(button=>button.addEventListener('click',()=>button.closest('dialog')?.close()));
