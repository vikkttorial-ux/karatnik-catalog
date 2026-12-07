const PORTAL=['127.0.0.1','localhost'].includes(location.hostname)?location.origin:'https://karatnik-product-photos.workspace-903713.chatgpt.site';
const canHost=()=>location.origin==='https://vikkttorial-ux.github.io'&&location.pathname.startsWith('/karatnik-catalog/')||location.origin===PORTAL&&['/','/showcase','/staff-catalog','/attributes','/passport'].includes(location.pathname)||['127.0.0.1','localhost'].includes(location.hostname)&&!location.pathname.startsWith('/catalog-editor');
function init(){
 if(window.__karatnikInlineEditor||!canHost()||new URLSearchParams(location.search).get('client')==='1'||new URLSearchParams(location.search).has('picks'))return;
 window.__karatnikInlineEditor=true;
 let logged=false,ready=false,product=null,focusBefore=null,frame,dialog,dirty=false;
 const button=document.createElement('button');button.type='button';button.className='ce-entry';button.textContent='Вход сотрудника';
 const styles=document.createElement('style');styles.textContent='.ce-entry,.ce-card-edit{min-height:40px;padding:9px 12px;border:1px solid #620f0b;border-radius:7px;background:#fff9ee;color:#620f0b;cursor:pointer;font:14px Arial,sans-serif;margin:6px}.ce-entry{margin-left:auto}.ce-overlay{width:min(1050px,96vw);height:94dvh;max-width:none;max-height:96dvh;border:1px solid #d8c9ba;padding:0;border-radius:12px;overflow:hidden;background:white}.ce-overlay::backdrop{background:#20150fb8}.ce-overlay-head{display:flex;gap:12px;justify-content:space-between;align-items:center;padding:10px 16px;background:#f5eee4;color:#620f0b;font:15px Arial,sans-serif}.ce-overlay-head button{min-height:40px;background:white;color:#620f0b;border:1px solid #cbb8a0;border-radius:6px;padding:6px 12px;cursor:pointer}.ce-overlay iframe{width:100%;height:calc(100% - 62px);border:0;background:white}.ce-editor-slot:empty{display:none}@media(max-width:600px){.ce-overlay{width:100vw;height:100dvh;max-height:100dvh;border-radius:0}.ce-entry{font-size:12px}}';document.head.append(styles);
 function send(message){if(frame&&ready)frame.contentWindow.postMessage(message,PORTAL);}
 function defaultProduct(){const key=new URLSearchParams(location.search).get('product');return /^[a-f0-9]{64}$/.test(key||'')?{key}:null;}
 function open(target=null){
  product=target||defaultProduct();focusBefore=document.activeElement;
  if(!dialog){dialog=document.createElement('dialog');dialog.className='ce-overlay';dialog.setAttribute('aria-label','Редактор карточки товара');const head=document.createElement('div');head.className='ce-overlay-head';const label=document.createElement('strong');label.textContent='Карточка товара · характеристики и комплект';const close=document.createElement('button');close.type='button';close.textContent='Назад к каталогу';close.onclick=()=>send({type:'karatnik-editor-request-close'});head.append(label,close);frame=document.createElement('iframe');frame.title='Редактирование карточки Каратник';frame.referrerPolicy='strict-origin';frame.src=PORTAL+'/catalog-editor?parentOrigin='+encodeURIComponent(location.origin);dialog.append(head,frame);dialog.addEventListener('cancel',e=>{e.preventDefault();send({type:'karatnik-editor-request-close'});});document.body.append(dialog);}
  if(!dialog.open)dialog.showModal();send({type:'karatnik-editor-open',product});
 }
 button.onclick=()=>open();
 const bulkButton=document.createElement('button');bulkButton.type='button';bulkButton.className='ce-card-edit';bulkButton.textContent='Разметить категорию';bulkButton.onclick=()=>open({bulk:true});
 function attach(){
  const header=document.querySelector('.sc-header-actions')||document.querySelector('header');if(header&&!button.isConnected)header.append(button);if(header&&logged&&!bulkButton.isConnected)header.append(bulkButton);if(!logged)bulkButton.remove();
  document.querySelectorAll('[data-editor-art][data-editor-brand],article.card[data-art][data-brand],[data-editor-key]').forEach(slot=>{
   if(!logged){slot.querySelectorAll(':scope > .ce-card-edit').forEach(b=>b.remove());return;}if(slot.querySelector(':scope > .ce-card-edit'))return;
   const data=slot.dataset,target=data.editorKey?{key:data.editorKey}:{art:data.editorArt||data.art,brand:data.editorBrand||data.brand};if(!target.key&&(!target.art||!target.brand))return;
   const b=document.createElement('button');b.type='button';b.className='ce-card-edit';b.textContent='Редактировать карточку';b.onclick=()=>open(target);slot.append(b);
  });
 }
 window.addEventListener('message',event=>{
  if(!frame||event.source!==frame.contentWindow||event.origin!==PORTAL)return;const m=event.data;
  if(m?.type==='karatnik-editor-ready'){ready=true;send({type:'karatnik-editor-open',product});}
  if(m?.type==='karatnik-editor-auth'){logged=m.loggedIn===true;button.textContent=logged?'Режим сотрудника':'Вход сотрудника';attach();}
  if(m?.type==='karatnik-editor-dirty')dirty=m.dirty===true;
  if(m?.type==='karatnik-editor-close'){dialog?.close();focusBefore?.focus?.();dirty=false;}
  if(m?.type==='karatnik-editor-updated'&&m.status==='approved')window.dispatchEvent(new CustomEvent('karatnik:catalog-updated'));
 });
 document.addEventListener('click',event=>{const a=event.target.closest?.('a');if(!a)return;let u;try{u=new URL(a.href);}catch{return;}if(u.origin!==PORTAL||u.pathname!=='/attributes')return;const card=a.closest('[data-art][data-brand]'),key=u.searchParams.get('product');if(!card&&!key)return;event.preventDefault();event.stopImmediatePropagation();open(card?{art:card.dataset.art,brand:card.dataset.brand}:{key});},true);
 window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
 let pending=false;new MutationObserver(()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;attach();});}).observe(document.body,{childList:true,subtree:true});attach();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();

