/* Public content + published site overrides + local preview draft. No remote backend. */
(function(){
 'use strict';
 const base=window.WELLGOING_CONTENT||{};
 function merge(a,b){if(!b||typeof b!=='object')return a;for(const [k,v] of Object.entries(b)){if(v&&typeof v==='object'){a[k]=merge(a[k]&&typeof a[k]==='object'?a[k]:(Array.isArray(v)?[]:{}),v)}else if(typeof v==='string'){a[k]=v}}return a}
 // 운영형 사이트에서는 사용자 브라우저의 임시 콘텐츠가 게시 내용보다 우선하지 않습니다.
 window.WELLGOING_CONTENT=merge(typeof structuredClone==='function'?structuredClone(base):JSON.parse(JSON.stringify(base)),window.WELLGOING_PUBLISHED_PATCH||{});
 function readPath(obj,path){return path.split('.').reduce((o,k)=>o&&o[k],obj)}

 const imagePatch=window.WELLGOING_CONTENT.images||{};
 if(imagePatch.body && window.WELLGOING_CONTENT.products?.body)window.WELLGOING_CONTENT.products.body.image=imagePatch.body;
 if(imagePatch.dent && window.WELLGOING_CONTENT.products?.dent)window.WELLGOING_CONTENT.products.dent.image=imagePatch.dent;
 document.addEventListener('DOMContentLoaded',()=>{
   document.querySelectorAll('img[data-asset-key]').forEach(el=>{const src=imagePatch[el.dataset.assetKey];if(typeof src==='string' && (src.startsWith('data:image/') || /^assets\/uploads\/[a-f0-9]{32}\.webp$/.test(src))){el.removeAttribute('srcset');el.src=src}});
 
   document.querySelectorAll('[data-edit]').forEach(el=>{const raw=readPath(window.WELLGOING_CONTENT,el.dataset.edit);if(typeof raw==='string'){el.textContent=raw;el.style.whiteSpace='pre-line'}})
   const mainHeadline=document.querySelector('#hero-title');
   if(mainHeadline && window.WELLGOING_PUBLISHED_PATCH?.heroLead){const lines=String(window.WELLGOING_CONTENT.heroLead||'').split('\n');mainHeadline.replaceChildren();lines.forEach((line,i)=>{if(i)mainHeadline.append(document.createElement('br'));if(i===1){const em=document.createElement('em');em.textContent=line;mainHeadline.append(em)}else mainHeadline.append(document.createTextNode(line))});}
   const primaryThumb=document.querySelector('.gallery-thumb[data-gallery-image]');
   if(primaryThumb && imagePatch.body && /^assets\/uploads\/[a-f0-9]{32}\.webp$/.test(imagePatch.body)){ primaryThumb.dataset.galleryImage=imagePatch.body; delete primaryThumb.dataset.gallerySrcset; const img=primaryThumb.querySelector('img');if(img){img.removeAttribute('srcset');img.src=imagePatch.body;} }
   const pic=document.querySelector('#body-gallery-image');
   document.querySelectorAll('[data-gallery-image]').forEach(b=>b.addEventListener('click',()=>{if(pic){pic.removeAttribute('srcset');pic.src=b.dataset.galleryImage; if(b.dataset.gallerySrcset)pic.srcset=b.dataset.gallerySrcset; if(b.dataset.galleryWidth)pic.width=Number(b.dataset.galleryWidth); if(b.dataset.galleryHeight)pic.height=Number(b.dataset.galleryHeight); pic.alt=b.dataset.galleryAlt||'';}document.querySelectorAll('.gallery-thumb').forEach(e=>e.classList.toggle('active',e===b))}));
   const form=document.querySelector('#inquiryForm');if(form && !window.WELLGOING_INQUIRY_API){
     const preset=new URLSearchParams(location.search).get('type');if(preset && form.elements.type.querySelector('option[value="'+preset.replace(/[^a-z]/g,'')+'"]'))form.elements.type.value=preset;
     form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const d=new FormData(form);const kinds={product:'Product inquiry',institution:'Institutional supply',ai:'AI care',global:'International distribution',partnership:'Business partnership'};const tag=kinds[d.get('type')]||'Other inquiry';const subject='[WELLGOING] '+tag+' / '+d.get('name');const body=['Inquiry type: '+tag,'Name: '+d.get('name'),'Organization: '+(d.get('org')||'-'),'Email: '+d.get('email'),'Phone: '+(d.get('phone')||'-'),'','Message:',d.get('message')].join('\n');location.href='mailto:wellgoing@wellgoing.kr'+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);document.querySelector('#formFeedback').textContent='When your email application opens, press Send yourself. This page does not store or automatically send inquiries. If the email window does not open, email wellgoing@wellgoing.kr directly.'})
   }
 })
})();
