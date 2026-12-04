import { tr, setLanguage, LANGUAGE_KEY } from "./i18n";
import { useEffect, useState } from 'react';
import Sidebar, { navigation } from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import RoomPage from './pages/RoomPage';
import GuestPage from './pages/GuestPage';
import ReservationPage from './pages/ReservationPage';
import StaffPage from './pages/StaffPage';
import RestaurantPage from './pages/RestaurantPage';
import HouseKeepingPage from './pages/HouseKeepingPage';
import { initialData } from './data';
import './App.css';
import { Billing, Analytics } from './pages/Operations';
const STORAGE = 'hotel-management-v1';
const pages = {
  rooms: RoomPage,
  guests: GuestPage,
  reservations: ReservationPage,
  staff: StaffPage,
  restaurant: RestaurantPage,
  housekeeping: HouseKeepingPage,
  payments: Billing,
  reports: ({
    data
  }) => <Analytics data={data} />
};
function getPage() {
  const p = window.location.hash.slice(1);
  return navigation.some(n => n[0] === p) ? p : 'dashboard';
}
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE));
    return saved && Object.keys(initialData).filter(k => k !== 'payments').every(k => Array.isArray(saved[k])) ? {
      ...saved,
      payments: Array.isArray(saved.payments) ? saved.payments : []
    } : initialData;
  } catch {
    return initialData;
  }
}
export default function App() {
 const [language,changeLanguage]=useState(()=>{try{return localStorage.getItem(LANGUAGE_KEY)||'en'}catch{return 'en'}});
 const lang=['en','fr','ar'].includes(language)?language:'en';
 setLanguage(lang);
 useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';try{localStorage.setItem(LANGUAGE_KEY,lang)}catch{}},[lang]);
  const [data, setData] = useState(() => {
      const d = load();
      return {
        ...d,
        reservations: d.reservations.map(r => ({
          ...r,
          nightly_rate: r.nightly_rate ?? d.rooms.find(x => String(x.id) === r.room_id)?.price ?? 0
        }))
      };
    }),
    [page, setPage] = useState(getPage),
    [storageError, setStorageError] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(data));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [data]);
  useEffect(() => {
    const fn = () => setPage(getPage());
    window.addEventListener('hashchange', fn);
    return () => window.removeEventListener('hashchange', fn);
  }, []);
  function navigate(p) {
    setPage(p);
    window.location.hash = p;
  }
  function save(item) {
    if (page === 'reservations' && data.payments.some(p => p.reservation_id === String(item.id))) {
      const old = data.reservations.find(r => r.id === item.id);
      if (item.status === 'Cancelled' || ['room_id', 'guest_id', 'check_in', 'check_out'].some(k => old[k] !== item[k])) return 'Remove linked payments before changing booking details or cancelling.';
    }
    if (page === 'reservations') {
      const old = data.reservations.find(r => r.id === item.id);
      item = {
        ...item,
        nightly_rate: old?.room_id === item.room_id && old.nightly_rate != null ? old.nightly_rate : data.rooms.find(r => String(r.id) === item.room_id)?.price
      };
    }
    if (page === 'rooms' && item.status !== 'Occupied' && data.reservations.some(r => r.room_id === String(item.id) && r.status === 'Checked in')) return 'Check out the active guest before changing room status.';
    if (page === 'rooms' && item.status === 'Maintenance' && data.reservations.some(r => r.room_id === String(item.id) && r.status === 'Confirmed')) return 'Cancel or move confirmed reservations before maintenance.';
    setData(prev => {
      const old = prev[page].find(x => x.id === item.id);
      const records = old ? prev[page].map(x => x.id === item.id ? item : x) : [...prev[page], item];
      const next = {
        ...prev,
        [page]: records
      };
      if (page === 'reservations') {
        const affected = [item.room_id, old?.room_id];
        next.rooms = prev.rooms.map(r => {
          if (!affected.includes(String(r.id))) return r;
          const occupied = records.some(x => x.room_id === String(r.id) && x.status === 'Checked in');
          return occupied ? {
            ...r,
            status: 'Occupied'
          } : r.status === 'Occupied' ? {
            ...r,
            status: 'Available'
          } : r;
        });
      }
      return next;
    });
    return null;
  }
  function remove(id) {
    if (page === 'reservations' && data.payments.some(p => p.reservation_id === String(id))) return 'Reservation has linked payments.';
    const key = String(id);
    if (page === 'rooms' && (data.reservations.some(r => r.room_id === key) || data.housekeeping.some(r => r.room_id === key))) return 'Room is linked to reservations or tasks.';
    if (page === 'guests' && data.reservations.some(r => r.guest_id === key)) return 'Guest is linked to reservations.';
    if (page === 'staff' && data.housekeeping.some(r => r.staff_id === key)) return 'Staff member is linked to tasks.';
    if (page === 'reservations' && data.reservations.some(r => r.id === id && r.status === 'Checked in')) return 'Check out the guest before deleting the reservation.';
    setData(prev => ({
      ...prev,
      [page]: prev[page].filter(x => x.id !== id)
    }));
    return null;
  }
  const Page = pages[page];
  return <div className="app"><Sidebar page={page} onNavigate={navigate} /><div className="workspace"><Navbar language={lang} onLanguage={changeLanguage} title={navigation.find(n => n[0] === page)[2]} /><main>{storageError && <p role="alert" className="error">{tr("Browser storage unavailable; changes may be lost.")}</p>}{Page ? <Page key={page} data={data} items={data[page]} onSave={save} onDelete={remove} /> : <Dashboard data={data} onNavigate={navigate} />}</main></div></div>;
}