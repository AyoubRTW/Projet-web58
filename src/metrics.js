export const today=()=>new Date().toISOString().slice(0,10);
export const addDays=(date,n)=>{const d=new Date(date+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
export const nights=(a,b)=>Math.max(0,(Date.parse(b)-Date.parse(a))/86400000);
export const active=r=>['Confirmed','Checked in'].includes(r.status);
export const charge=(r,data)=>nights(r.check_in,r.check_out)*(r.nightly_rate??data.rooms.find(x=>String(x.id)===r.room_id)?.price??0);
export const paid=(r,data)=>data.payments.filter(p=>p.reservation_id===String(r.id)).reduce((s,p)=>s+p.amount,0);
export function exportCSV(name,rows){const csv=rows.map(row=>row.map(v=>'"'+String(v??'').replace(/^[=+\-@\t\r]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=name+'.csv';a.click();URL.revokeObjectURL(url);}
