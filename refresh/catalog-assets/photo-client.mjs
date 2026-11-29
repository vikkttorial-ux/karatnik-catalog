import {labelModelKey} from './live-labels-client.mjs?v=sync1129';
import {editorUrl} from './navigation-context.mjs?v=nav1125';
import {galleryPhotoUrl} from './photo-gallery.mjs?v=gallery-1119';
export const PHOTO_PORTAL = 'https://karatnik-product-photos.workspace-903713.chatgpt.site';
const MANIFEST_URL = `${PHOTO_PORTAL}/api/public/photos`;
const APPROVED_IMAGE = /^https:\/\/karatnik-product-photos\.workspace-903713\.chatgpt\.site\/api\/images\/[0-9a-f-]{36}$/i;
export const isApprovedPhotoUrl = value => typeof value==='string' && APPROVED_IMAGE.test(value);
export const hasProductPhoto = item => /^photos\/[^/\\]+\.webp$/i.test(item?.photo||'') && !(item.photo||'').includes('..') || (item?.photoSource==='approved' && !!galleryPhotoUrl(item.photo));

export function photoPair(art, brand) {
  return labelModelKey(art,brand);
}

export async function photoUploadUrl(art, brand) {
  try{const r=await fetch(PHOTO_PORTAL+'/api/public/model-key?article='+encodeURIComponent(art)+'&brand='+encodeURIComponent(brand),{mode:'cors',cache:'no-store',signal:AbortSignal.timeout(5000)});if(r.ok){const data=await r.json();if(/^[a-f0-9]{64}$/.test(data.productKey))return editorUrl(PHOTO_PORTAL+'/?product='+data.productKey,location.href);}}catch{}
  const originalPair=String(art||'').trim()+'|'+String(brand||'').trim().toLocaleLowerCase('ru');
  const key = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(originalPair));
  const hex = [...new Uint8Array(key)].map(byte => byte.toString(16).padStart(2, '0')).join('');
  return editorUrl(`${PHOTO_PORTAL}/?product=${encodeURIComponent(hex)}`,location.href);
}

export function approvedPhotoMap(manifest) {
 const photos=new Map();
 for(const item of manifest?.items||[]){
  if(!item||typeof item.art!=='string'||typeof item.brand!=='string'||!galleryPhotoUrl(item.url))continue;
  const gallery=Array.isArray(item.photos)?item.photos.filter(p=>p&&galleryPhotoUrl(p.url)):[];
  const key=photoPair(item.art,item.brand),old=photos.get(key),nextAt=Date.parse(item.updatedAt||''),oldAt=Date.parse(old?.updatedAt||''),chooseNew=!old||Number.isFinite(nextAt)&&(!Number.isFinite(oldAt)||nextAt>oldAt);
  const selected=chooseNew?item:old;const all=[...(old?.photos||[]),...gallery,old?.url?{url:old.url}:null,item.url?{url:item.url}:null].filter(Boolean);
  photos.set(key,{...selected,photos:all.filter((p,i)=>all.findIndex(q=>q.url===p.url)===i)});
 }
 return photos;
}
export async function loadApprovedPhotos({live=false}={}) {
 try {
  const response=await fetch(live?MANIFEST_URL:new URL('./approved-photos.json',import.meta.url),{cache:'no-store',...(live?{mode:'cors'}:{}),signal:AbortSignal.timeout(live?15000:3000)});
  return response.ok?approvedPhotoMap(await response.json()):new Map();
 } catch {return new Map();}
}

export function appendPhotoUploadLink(container, art, brand) {
  const link = document.createElement('a');
  link.className = 'add-photo-link';
  link.href = PHOTO_PORTAL;
  link.textContent = 'Добавить фото';
  link.setAttribute('aria-label', `Добавить фото: ${art}`);
  link.addEventListener('click', async event => {
    event.preventDefault();
    try { location.assign(await photoUploadUrl(art, brand)); }
    catch { location.assign(editorUrl(PHOTO_PORTAL,location.href)); }
  });
  container.append(link);
  return link;
}



