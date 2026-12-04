import {locale} from './i18n';
export const initialData = {
 payments: [],
 rooms: [{id:1,room_number:'101',room_type:'Single',price:250,status:'Available'},{id:2,room_number:'102',room_type:'Double',price:400,status:'Occupied'},{id:3,room_number:'103',room_type:'Suite',price:750,status:'Available'}],
 guests: [{id:11,name:'Amine Example',email:'amine@example.com',phone:'0600000000'}],
 reservations: [{id:21,guest_id:'11',room_id:'2',check_in:'2026-12-04',check_out:'2026-12-07',status:'Checked in'}],
 staff: [{id:31,name:'Sara Example',role:'Receptionist',shift:'Morning',status:'Active'}],
 restaurant: [{id:41,item:'Breakfast',quantity:2,price:65,status:'Served'}],
 housekeeping: [{id:51,room_id:'1',staff_id:'31',task:'Room cleaning',date:'2026-12-04',status:'Pending'}]
};
export const money = value => new Intl.NumberFormat(locale(),{style:'currency',currency:'MAD',maximumFractionDigits:2}).format(value);
export const labelFor = (list,id,key) => list.find(x=>String(x.id)===String(id))?.[key] || '—';
