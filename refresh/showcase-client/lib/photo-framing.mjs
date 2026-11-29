export function photoPosition(value){return value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(k=>['x','y'].includes(k))&&['x','y'].every(k=>typeof value[k]==='number'&&Number.isFinite(value[k])&&value[k]>=0&&value[k]<=100)?{x:value.x,y:value.y}:null;}
export function photoPositionStyle(value){const p=photoPosition(value)||{x:50,y:55};return `${p.x}% ${p.y}%`;}
export function sizeLabel(value){const s=String(value??'').trim();return /^0+(?:[.,]0+)?$/.test(s)?'единый':s;}
