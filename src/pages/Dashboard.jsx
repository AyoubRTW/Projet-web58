import { tr } from "../i18n";
import { Analytics } from './Operations';
import Roomcard from '../components/Roomcard';
import { money, labelFor } from '../data';
export default function Dashboard({
  data,
  onNavigate
}) {
  const occupied = data.rooms.filter(r => r.status === 'Occupied').length,
    sellable = data.rooms.filter(r => r.status !== 'Maintenance').length;
  const rate = sellable ? Math.round(occupied / sellable * 100) : 0;
  const bookings = data.reservations.filter(r => ['Confirmed', 'Checked in'].includes(r.status));
  const orders = data.restaurant.filter(r => r.status === 'Paid').reduce((s, r) => s + r.price * r.quantity, 0);
  const stats = [['Occupancy', `${rate}%`, `${occupied} ${tr("of")} ${sellable} ${tr("sellable rooms")}`, '▤'], ['Active bookings', bookings.length, 'Confirmed or checked in', '▣'], ['Registered guests', data.guests.length, 'Guest directory', '♙'], ['Paid restaurant orders', money(orders), 'Recorded order revenue', '☕']];
  return <><section className="page-heading"><div><p className="eyebrow">{tr("OVERVIEW")}</p><h1>{tr("Hotel dashboard")}</h1><p>{tr("Monitor your property and manage daily operations.")}</p></div><button className="primary" onClick={() => onNavigate('reservations')}>{tr("Manage reservations")}</button></section><div className="stats">{stats.map(([label, value, detail, icon]) => <article className="stat" key={label}><span className="stat-icon">{icon}</span><p>{tr(label)}</p><strong>{value}</strong><small>{tr(detail)}</small></article>)}</div><div className="dashboard-grid"><section className="panel dashboard-panel"><div className="panel-heading"><h2>{tr("Room occupancy")}</h2><button className="text-button" onClick={() => onNavigate('rooms')}>{tr("View rooms \u2192")}</button></div><div className="occupancy"><strong>{rate}%</strong><span>{tr("Current occupancy")}</span><div className="progress" role="progressbar" aria-label={tr("Occupancy")} aria-valuenow={rate} aria-valuemin={0} aria-valuemax={100}><div style={{
              width: `${rate}%`
            }} /></div></div>{data.rooms.slice(0, 5).map(r => <Roomcard key={r.id} room={r} />)}{!data.rooms.length && <p>{tr("No rooms yet.")}</p>}</section><section className="panel dashboard-panel"><div className="panel-heading"><h2>{tr("Active reservations")}</h2><button className="text-button" onClick={() => onNavigate('reservations')}>{tr("View all \u2192")}</button></div>{bookings.slice(0, 6).map(r => <div className="booking" key={r.id}><div><strong>{labelFor(data.guests, r.guest_id, 'name')}</strong><p>{tr("Room")}{" "}{labelFor(data.rooms, r.room_id, 'room_number')} · {r.check_in} {tr("to")} {r.check_out}</p></div><span className={'badge ' + r.status.toLowerCase().replaceAll(' ', '-')}>{tr(r.status)}</span></div>)}{!bookings.length && <p>{tr("No active bookings.")}</p>}<div className="task-summary"><strong>{data.housekeeping.filter(t => t.status !== 'Completed').length}</strong>{" "}{tr("open housekeeping tasks")}<button className="text-button" onClick={() => onNavigate('housekeeping')}>{tr("View tasks \u2192")}</button></div></section></div><Analytics data={data} /><p className="demo-note">{tr("Demo workspace \xB7 Data is stored in this browser, not on a server.")}</p></>;
}