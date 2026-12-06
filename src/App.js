import {tr,setLanguage,LANGUAGE_KEY} from './i18n';
import {useEffect,useState} from 'react';
import Sidebar,{navigation} from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import RoomPage from './pages/RoomPage';
import GuestPage from './pages/GuestPage';
import ReservationPage from './pages/ReservationPage';
import StaffPage from './pages/StaffPage';
import RestaurantPage from './pages/RestaurantPage';
import HouseKeepingPage from './pages/HouseKeepingPage';
import {Billing,Analytics} from './pages/Operations';
import {request,loadData,endpoints} from './api';
import './App.css';
import Accounts from './pages/Accounts';
import {PasswordForm} from './pages/AuthForms';
const pages={rooms:RoomPage,guests:GuestPage,reservations:ReservationPage,staff:StaffPage,restaurant:RestaurantPage,housekeeping:HouseKeepingPage,payments:Billing,reports:Analytics};
const SESSION_KEY='hotel.session.token';
function readToken(){try{return sessionStorage.getItem(SESSION_KEY)}catch{return null}}
function storeToken(token){try{if(token)sessionStorage.setItem(SESSION_KEY,token);else sessionStorage.removeItem(SESSION_KEY)}catch{}}
function getPage(){const p=window.location.hash.slice(1);return navigation.some(n=>n[0]===p)?p:'dashboard';}
export default function App(){
 const [lang,setLang]=useState(()=>localStorage.getItem(LANGUAGE_KEY)||'en');
 setLanguage(lang);
 useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';localStorage.setItem(LANGUAGE_KEY,lang)},[lang]);
 const params=new URLSearchParams(window.location.search);
 const [authMode,setAuthMode]=useState(()=>params.has('reset_token')?'reset':'login'),[passwordOpen,setPasswordOpen]=useState(false);
 const [session,setSession]=useState(null),[data,setData]=useState(null),[page,setPage]=useState(getPage),[error,setError]=useState(''),[busy,setBusy]=useState(false),[email,setEmail]=useState(''),[password,setPassword]=useState('');
 useEffect(()=>{const fn=()=>setPage(getPage());window.addEventListener('hashchange',fn);return()=>window.removeEventListener('hashchange',fn)},[]);
 const [restoring,setRestoring]=useState(()=>Boolean(readToken())&&!params.has('reset_token'));
 useEffect(()=>{
  const token=readToken();if(!token||new URLSearchParams(window.location.search).has('reset_token'))return;
  let active=true;
  async function restore(){try{const s=await request('session',token);if(!s?.permissions?.pages?.length)throw new Error('Invalid session.');const rows=await loadData(token,s.permissions.read);if(active){setSession({...s,token});setData(rows);}}catch(e){if(active){if([401,403].includes(e.status))storeToken(null);setError(e.message);}}finally{if(active)setRestoring(false);}}
  restore();return()=>{active=false};
 },[]);
 const activePage=session?(session.permissions.pages.includes(page)?page:session.permissions.pages[0]):page;
 function navigate(p){if(session&&!session.permissions.pages.includes(p))return;setPage(p);window.location.hash=p;}
 async function login(e){e.preventDefault();setBusy(true);setError('');try{const s=await request('login',null,'POST',{email,password});if(!s?.token||!Array.isArray(s?.permissions?.read)||!s.permissions.pages?.length)throw new Error('Login returned an invalid session.');try{setData(await loadData(s.token,s.permissions.read));setSession(s);storeToken(s.token);navigate(s.permissions.pages.includes(page)?page:s.permissions.pages[0]);setPassword('');}catch(e){await request('logout',s.token,'POST').catch(()=>{});throw e;}}catch(e){setError(e.message);}finally{setBusy(false);}}
 async function logout(){try{await request('logout',session.token,'POST');storeToken(null);setSession(null);setData(null);setError('');}catch(e){if(e.status===401){storeToken(null);setSession(null);setData(null);}setError(e.message);}}
 async function save(item){if(!session.permissions.write.includes(activePage))return 'Access denied.';if(busy)return 'Please wait.';setBusy(true);try{const old=data[activePage].find(x=>x.id===item.id);const path=endpoints[activePage];if(activePage==='payments'&&old)return 'Recorded payments cannot be modified.';if(activePage==='reservations'){
  if(!old){if(item.status!=='Confirmed')return 'New reservations must be Confirmed.';await request(path,session.token,'POST',item);}
  else if(old.status!==item.status){if(['room_id','guest_id','check_in','check_out'].some(k=>old[k]!==item[k]))return 'Save booking details separately before changing status.';const action={'Checked in':'check-in','Checked out':'check-out',Cancelled:'cancel'}[item.status];if(!action)return 'Invalid status transition.';await request(`${path}/${item.id}/${action}`,session.token,'PATCH');}
  else await request(`${path}/${item.id}`,session.token,'PUT',item);
 }else await request(old?`${path}/${item.id}`:path,session.token,old?'PUT':'POST',item);
 setData(await loadData(session.token,session.permissions.read));return null;}catch(e){return e.message;}finally{setBusy(false);}}
 async function remove(id){if(!session.permissions.write.includes(activePage))return 'Access denied.';if(busy)return 'Please wait.';if(activePage==='payments')return 'Recorded payments cannot be deleted.';setBusy(true);try{await request(`${endpoints[activePage]}/${id}`,session.token,'DELETE');setData(await loadData(session.token,session.permissions.read));return null;}catch(e){return e.message;}finally{setBusy(false);}}
 if(restoring)return <main className="login-shell"><p role="status">{tr('Loading…')}</p></main>;
 if(!session||!data)return <main className="login-shell"><section className="panel login-panel"><h1>{tr('Hotel Management')}</h1>{authMode==='login'&&<h2>{tr('Sign in')}</h2>}<label>{tr('Language')} <select value={lang} onChange={e=>setLang(e.target.value)}><option value="en">English</option><option value="fr">Français</option><option value="ar">العربية</option></select></label>{authMode==='login'?<><form onSubmit={login}><label>{tr('Email')}<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="username"/></label><label>{tr('Password')}<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password"/></label>{error&&<p role="alert" className="error">{tr(error)}</p>}<button className="primary" disabled={busy}>{tr('Sign in')}</button></form><button className="text-button" onClick={()=>{setAuthMode('forgot');setError('')}}>{tr('Forgot password?')}</button></>:<PasswordForm mode={authMode} initialEmail={params.get('email')||email} resetToken={params.get('reset_token')||''} onClose={()=>{window.history.replaceState({},'',window.location.pathname);setAuthMode('login')}}/>}</section></main>;
 const Page=pages[activePage];return <div className="app"><Sidebar page={activePage} onNavigate={navigate} allowed={session.permissions.pages}/><div className="workspace"><Navbar language={lang} onLanguage={setLang} title={navigation.find(n=>n[0]===activePage)?.[2]||"Workspace"} user={session.user} onLogout={logout} onPassword={()=>setPasswordOpen(true)}/><main>{error&&<p role="alert">{tr(error)}</p>}{busy&&<p role="status">{tr('Loading…')}</p>}{passwordOpen&&<section className="panel dashboard-panel"><PasswordForm mode="change" token={session.token} onClose={()=>setPasswordOpen(false)}/></section>}{activePage==='accounts'?<Accounts token={session.token} user={session.user}/>:Page?<Page key={activePage} data={data} items={data[activePage]} onSave={save} onDelete={remove}/>:<Dashboard data={data} onNavigate={navigate}/>}</main></div></div>;
}
