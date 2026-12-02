/* Supplemental gallery, dialog and legacy AI keyboard behavior. Navigation lives in script.js. */
(()=>{'use strict';
const $=(q,b=document)=>b.querySelector(q),$$=(q,b=document)=>Array.from(b.querySelectorAll(q));
const dialog=$('#productModal');let opener=null;
if(dialog){$$('[data-modal]').forEach(b=>b.addEventListener('click',()=>{opener=b}));dialog.addEventListener('close',()=>{if(opener?.isConnected)opener.focus();opener=null})}
const tabs=$$('[role="tab"][data-step]');
if(tabs.length){
 const panel=$('.mock-panel')||$('#aiMockTitle')?.parentElement;
 if(panel){panel.id=panel.id||'wg-care-step-panel';panel.setAttribute('role','tabpanel');panel.setAttribute('tabindex','0')}
 tabs.forEach((tab,i)=>{
  tab.id=tab.id||'wg-care-tab-'+(i+1);tab.setAttribute('tabindex',tab.classList.contains('active')?'0':'-1');
  if(panel)tab.setAttribute('aria-controls',panel.id);
  tab.addEventListener('click',()=>{tabs.forEach(x=>x.setAttribute('tabindex',x===tab?'0':'-1'));if(panel)panel.setAttribute('aria-labelledby',tab.id)});
  tab.addEventListener('keydown',e=>{let to=i;if(e.key==='ArrowDown'||e.key==='ArrowRight')to=(i+1)%tabs.length;else if(e.key==='ArrowUp'||e.key==='ArrowLeft')to=(i-1+tabs.length)%tabs.length;else if(e.key==='Home')to=0;else if(e.key==='End')to=tabs.length-1;else return;e.preventDefault();tabs[to].focus();tabs[to].click()});
 });
 const active=tabs.find(x=>x.getAttribute('aria-selected')==='true');if(active&&panel)panel.setAttribute('aria-labelledby',active.id);
}
const thumbs=$$('.gallery-thumb[data-gallery-image]');
thumbs.forEach((btn,i)=>{const img=$('img',btn);btn.type='button';btn.setAttribute('aria-label','View '+(img?.alt||'product image '+(i+1)));btn.setAttribute('aria-pressed',btn.classList.contains('active')?'true':'false');btn.addEventListener('click',()=>thumbs.forEach(x=>x.setAttribute('aria-pressed',String(x===btn))))});
})();
