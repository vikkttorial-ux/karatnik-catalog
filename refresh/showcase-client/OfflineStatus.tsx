import {useEffect,useState} from 'react';
export default function OfflineStatus({offline,updatedAt}:{offline:boolean;updatedAt?:string}){
 const [status,setStatus]=useState<any>({});
 useEffect(()=>{const update=(event:any)=>{if(event.data?.type==='offline-status')setStatus(event.data);};const error=(event:any)=>setStatus(event.detail);navigator.serviceWorker?.addEventListener('message',update);window.addEventListener('karatnik:offline-status',error);return()=>{navigator.serviceWorker?.removeEventListener('message',update);window.removeEventListener('karatnik:offline-status',error);};},[]);
 const date=updatedAt&&new Date(updatedAt).toLocaleString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
 const shortDate=updatedAt&&new Date(updatedAt).toLocaleString('ru-RU',{timeZone:'Europe/Moscow',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
 const text=offline?`Без сети · сохранённые данные${date?' на '+date+' МСК':''}. Наличие и стоимость уточним после подключения.`:status.storageError?'Просмотр доступен. Не удалось сохранить все фото для просмотра без сети.':status.total?status.complete?'Витрина сохранена для просмотра без интернета':`Автосохранение фото: ${status.done||0} из ${status.total}${status.failed?' · часть фото пока не загрузилась':''}`:'Данные обновляются автоматически · фото сохраняются для просмотра без интернета';
 const compact=offline?'Без сети · '+(shortDate||'сохранённые данные'):status.storageError?'Часть фото офлайн':status.total?status.complete?'Сохранено офлайн':`Фото офлайн: ${status.done||0}/${status.total}`:'Автосохранение';
 return <div className={'offline-status '+(offline?'is-offline':'')} role="status" aria-live="polite" title={text} aria-label={text}>{compact}</div>;
}
