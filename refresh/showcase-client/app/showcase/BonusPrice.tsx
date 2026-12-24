import {bonusOffer} from '../../lib/gram-sale-core.mjs';
import {VK_CHAT} from '../../lib/showcase-customer.mjs';
import {money} from './CustomerUI';
import './bonus-price.css';
export const offerFor=(product:any,variant:any)=>variant?bonusOffer({baseAmount:variant.baseAmount,price:variant.price,discount:variant.discount,assay:variant.attributes?.Проба||product.attributes?.Проба,gramRate:variant.gramRate}):null;
export default function BonusPrice({product,variant,from=false,detail=false}:{product:any;variant:any;from?:boolean;detail?:boolean}){
 const o=offerFor(product,variant),prefix=from?'от ':'';
 if(!o)return <p className={detail?'sc-detail-price':'sc-price'}>{variant?.baseAmount&&variant?.price!=null&&variant.baseAmount>variant.price&&<del title="Цена без скидки">{money(variant.baseAmount)}</del>}{variant?.price==null?'Стоимость уточняется':prefix+money(variant.price)}</p>;
 const explanation=`${money(o.baseAmount)} − ${o.discount}% = ${money(o.price)}; до ${o.cap}% бонусами (${o.bonus.toLocaleString('ru-RU')} баллов); к оплате ${money(o.priceWithBonus)}, если баллов хватает.`;
 return <div className={'sc-bonus-price '+(detail?'sc-bonus-detail':'')}>
  <div className="sc-bonus-main"><del title="Цена без скидки">{money(o.baseAmount)}</del><span className="sc-bonus-chip">−{o.discount}% + до {o.cap}% бонусами</span></div>
  <strong className="sc-bonus-final" title={explanation}>{prefix}{money(o.priceWithBonus)}<small> с бонусами</small></strong>
  <span className="sc-bonus-condition">Без бонусов {money(o.price)} · нужно {o.bonus.toLocaleString('ru-RU')} баллов{from?' для указанного экземпляра':''}</span>
  <details className="sc-bonus-breakdown"><summary title={explanation}>Почему такая цена?</summary><div><span>Первая цена <b>{money(o.baseAmount)}</b></span><span>Скидка −{o.discount}% <b>{money(o.price)}</b></span><span>Списать до {o.cap}% <b>{o.bonus.toLocaleString('ru-RU')} баллов</b></span><span>Итого при достаточном балансе <b>{money(o.priceWithBonus)}</b></span><small>{o.endsOn?'Повышенный лимит действует до '+o.endsOn+' включительно. ':''}Фактический баланс и доступность списания проверит консультант.</small></div></details>
  <a className="sc-bonus-check" href={VK_CHAT} target="_blank" rel="noopener noreferrer">Проверить мои бонусы ↗</a>
 </div>;
}
