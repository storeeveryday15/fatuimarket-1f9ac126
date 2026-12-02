import { describe, expect, it } from 'vitest';
import { mayFulfil, packageDefinition, purchasable, supplierOrderStatus, validateInputs } from '../lib/storefront-policy';
const pack = { id:'s', service_code:'S1', service_name:'100', price:120, approved:true, min_quantity:1, max_quantity:1, available:true, validation_code:null, input_fields:[], raw:{} };
const topup = { id:'p', slug:'ww', name:'WW', product_code:'TOPUP_WW', product_type:'topup', region:null, category:null, icon_url:null, featured:false, validation_code:'WW', raw:{ fields:[{name:'userid',label:'User ID',required:true},{name:'serverid',label:'Server',required:true,options:[{label:'Asia',value:'os_asia'}]}], server:[{label:'Asia',value:'os_asia'}] }, packages:[] };
describe('storefront policy', () => {
  it('unapproved prices are not purchasable', () => expect(purchasable(topup, { ...pack, approved:false })).toBe(false));
  it('server options keep exact supplier value', () => expect(packageDefinition(topup, pack).fields[1].choices[0].value).toBe('os_asia'));
  it('rejects invented server values', () => expect(() => validateInputs(packageDefinition(topup, pack).fields, { userid:'1', serverid:'Asia' }, { serverid:[{value:'os_asia',label:'Asia'}] })).toThrow());
  it('gift cards need no player ID', () => expect(packageDefinition({ ...topup, product_type:'giftcard', raw:{fields:[]} }, pack).fields).toEqual([]));
  it('login products are excluded', () => expect(packageDefinition({ ...topup, product_code:'TOPUP_GAME_LOGIN' }, pack).exclusion).toBeTruthy());
  it('only verified paid orders can be fulfilled', () => { expect(mayFulfil({ status:'paid', utr:'1', verified_at:'x' })).toBe(true); expect(mayFulfil({ status:'pending_verification', utr:'1', verified_at:null })).toBe(false); });
  it('failure is separate and refund states are preserved', () => { expect(supplierOrderStatus('failed','processing')).toBe('failed'); expect(supplierOrderStatus('completed','refunded')).toBe('refunded'); });
});
