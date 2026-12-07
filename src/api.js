import axios from 'axios';

const configuredBase = (process.env.REACT_APP_API_URL || '/api').replace(/\/+$/, '');
const base = process.env.NODE_ENV === 'development' && ['http://127.0.0.1:8000/api', 'http://localhost:8000/api'].includes(configuredBase) ? '/api' : configuredBase;
export const endpoints = {rooms:'rooms',guests:'guests',staff:'staff',restaurant:'restaurant-orders',housekeeping:'housekeeping',reservations:'reservations',payments:'payments'};
export async function request(path, token, method='GET', body) {
 const label = `${method} /api/${path}`;
 let response;
 try {
  response = await axios.request({
   url: `${base}/${path}`,
   method,
   headers: {Accept:'application/json', ...(body!==undefined?{'Content-Type':'application/json'}:{}), ...(token?{Authorization:`Bearer ${token}`}:{})},
   ...(body!==undefined?{data:body}:{}),
   responseType:'text',
   transformResponse:[value=>value],
   validateStatus:()=>true,
   timeout:30000
  });
 } catch {
  throw new Error(`${label}: Cannot reach Laravel or request timed out. Check Laravel at http://127.0.0.1:8000 and restart React.`);
 }
 const text=response.data ?? '';
 let data=null;
 if(text.trim()) {
  try { data=JSON.parse(text); }
  catch { throw new Error(`${label}: Invalid JSON response (HTTP ${response.status}). Check the Laravel terminal.`); }
 }
 if(response.status<200 || response.status>=300) {const error=new Error(`${label}: ${Object.values(data?.errors||{}).flat().join(' ')||data?.message||`HTTP ${response.status}`}`);error.status=response.status;throw error;}
 if(data===null && method==='GET') throw new Error(`${label}: Empty response. The controller must return JSON (use [] for an empty list).`);
 return data;
}
export async function loadData(token,allowed=Object.keys(endpoints)){
 return Object.fromEntries(await Promise.all(Object.entries(endpoints).map(async ([key,path])=>{
  const rows=allowed.includes(key)?await request(path,token):[];
  if(!Array.isArray(rows)) throw new Error(`GET /api/${path}: Expected a JSON array.`);
  return [key,rows.map(row=>{const r={...row}; for(const k of ['room_id','guest_id','staff_id','reservation_id'])if(r[k]!=null)r[k]=String(r[k]);for(const k of ['price','nightly_rate','amount','quantity'])if(r[k]!=null)r[k]=Number(r[k]);return r;})];
 })));
}
