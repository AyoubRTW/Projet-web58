import { tr, dateLabel } from "../i18n";
import { useState } from 'react';
import { money, labelFor } from '../data';
import { today, addDays, active, charge, paid, exportCSV, nights } from '../metrics';
import EntityPage from '../components/EntityPage';
export function Calendar({
  data
}) {
  const [start, setStart] = useState(today);
  const days = Array.from({
    length: 7
  }, (_, i) => addDays(start, i));
  return <section className="panel dashboard-panel extra"><div className="panel-heading"><div><h2>{tr("Reservation calendar")}</h2><p className="muted">{tr("Seven-day room availability \xB7 departure day excluded")}</p></div><div className="actions"><button className="secondary" onClick={() => setStart(addDays(start, -7))}>{tr("Previous")}</button><button className="secondary" onClick={() => setStart(today())}>{tr("Today")}</button><button className="secondary" onClick={() => setStart(addDays(start, 7))}>{tr("Next")}</button></div></div><label className="muted">{tr("Week starting")}<input type="date" value={start} onChange={e => e.target.value && setStart(e.target.value)} /></label><div className="table-wrap calendar"><table><thead><tr><th>{tr("Room")}</th>{days.map(d => <th key={d}>{dateLabel(d)}</th>)}</tr></thead><tbody>{data.rooms.map(room => <tr key={room.id}><th>{room.room_number}</th>{days.map(d => {
              const r = data.reservations.find(r => active(r) && r.room_id === String(room.id) && r.check_in <= d && d < r.check_out);
              return <td key={d}><span className={'calendar-cell ' + (r ? 'occupied' : room.status === 'Maintenance' ? 'maintenance' : 'available')}>{r ? labelFor(data.guests, r.guest_id, 'name') : tr(room.status === 'Maintenance' ? 'Blocked' : 'Free')}</span></td>;
            })}</tr>)}</tbody></table></div></section>;
}
export function RoomGrid({
  data
}) {
  return <section className="extra room-grid">{data.rooms.map(r => {
      const guest = data.reservations.find(x => x.room_id === String(r.id) && x.status === 'Checked in');
      const dirty = data.housekeeping.some(t => t.room_id === String(r.id) && t.status !== 'Completed');
      return <article className="panel room-tile" key={r.id}><div className="panel-heading"><span className="eyebrow">{tr(r.room_type)}</span><span className={'badge ' + r.status.toLowerCase()}>{tr(r.status)}</span></div><h2>{tr("Room")}{" "}{r.room_number}</h2><strong>{money(r.price)} <small>{tr("/ night")}</small></strong><p>{guest ? labelFor(data.guests, guest.guest_id, 'name') : tr('No checked-in guest')}</p><span className={'badge ' + (dirty ? 'pending' : 'available')}>{tr(dirty ? 'Open service task' : 'No open service task')}</span></article>;
    })}</section>;
}
export function Billing({
  data,
  items,
  onSave,
  onDelete
}) {
  const bookings = data.reservations.filter(r => r.status !== 'Cancelled');
  const [invoice, setInvoice] = useState(null);
  const r = bookings.find(x => x.id === invoice);
  return <><section className="page-heading"><div><p className="eyebrow">{tr("FINANCE")}</p><h1>{tr("Billing overview")}</h1><p>{tr("Room charges and recorded payments \xB7 MAD")}</p></div></section><section className="panel table-wrap"><table><thead><tr><th>{tr("Guest")}</th><th>{tr("Room charge")}</th><th>{tr("Paid")}</th><th>{tr("Balance")}</th><th>{tr("Invoice")}</th></tr></thead><tbody>{bookings.map(r => <tr key={r.id}><td>{labelFor(data.guests, r.guest_id, 'name')}</td><td>{money(charge(r, data))}</td><td>{money(paid(r, data))}</td><td>{money(charge(r, data) - paid(r, data))}</td><td><button className="secondary" onClick={() => setInvoice(r.id)}>{tr("Preview")}</button></td></tr>)}</tbody></table></section>{r && <div className="overlay"><section className="dialog invoice" role="dialog" aria-modal="true" aria-label={tr("Invoice preview")}><div className="dialog-heading"><h2>{tr("Hotel \xB7 Invoice preview")}</h2><button className="secondary" onClick={() => setInvoice(null)}>{tr("Close")}</button></div><p>{tr("Guest:")}{" "}{labelFor(data.guests, r.guest_id, 'name')}</p><p>{tr("Room")}{" "}{labelFor(data.rooms, r.room_id, 'room_number')} · {r.check_in} — {r.check_out}</p><p>{nights(r.check_in, r.check_out)}{" "}{tr("nights")}</p><p>{tr("Room charges:")}{" "}{money(charge(r, data))}</p><p>{tr("Payments:")}{" "}{money(paid(r, data))}</p><h2>{tr("Balance:")}{" "}{money(charge(r, data) - paid(r, data))}</h2><p className="muted">{tr("Demo statement \xB7 not a fiscal invoice")}</p><button className="primary" onClick={() => exportCSV('invoice-preview', [['Guest', 'Arrival', 'Departure', 'Charges', 'Paid', 'Balance'].map(tr), [labelFor(data.guests, r.guest_id, 'name'), r.check_in, r.check_out, charge(r, data), paid(r, data), charge(r, data) - paid(r, data)]])}>{tr("Export statement")}</button></section></div>}<div className="extra"><EntityPage title="Payments" description="Record payments manually; no real payment processing." items={items} onSave={onSave} onDelete={onDelete} fields={[{
        key: 'reservation_id',
        label: 'Reservation',
        options: bookings.map(r => ({
          value: String(r.id),
          label: labelFor(data.guests, r.guest_id, 'name') + ' · ' + r.check_in
        }))
      }, {
        key: 'amount',
        label: 'Amount (MAD)',
        type: 'number',
        min: 0.01,
        step: 0.01
      }, {
        key: 'date',
        label: 'Payment date',
        type: 'date',
        default: today()
      }, {
        key: 'method',
        label: 'Method',
        options: ['Cash', 'Card', 'Transfer']
      }]} columns={[{
        key: 'reservation_id',
        label: 'Reservation',
        render: p => labelFor(data.guests, bookings.find(r => String(r.id) === p.reservation_id)?.guest_id, 'name')
      }, {
        key: 'amount',
        label: 'Amount',
        render: p => money(p.amount)
      }, {
        key: 'date',
        label: 'Date'
      }, {
        key: 'method',
        label: 'Method'
      }]} validate={(p, id) => {
        const r = bookings.find(r => String(r.id) === p.reservation_id);
        return !r ? 'Choose a reservation' : !Number.isFinite(p.amount) || p.amount <= 0 ? 'Enter a positive amount' : p.amount + items.filter(x => x.id !== id && x.reservation_id === p.reservation_id).reduce((s, x) => s + x.amount, 0) > charge(r, data) ? 'Payment exceeds balance' : null;
      }} /></div></>;
}
export function Analytics({
  data
}) {
  const [date, setDate] = useState(today);
  const days = Array.from({
    length: 7
  }, (_, i) => addDays(date, i - 6));
  const values = days.map(d => data.payments.filter(p => p.date === d).reduce((s, p) => s + p.amount, 0));
  const max = Math.max(1, ...values);
  const arrivals = data.reservations.filter(r => active(r) && r.check_in === date),
    departures = data.reservations.filter(r => active(r) && r.check_out === date);
  return <section className="panel dashboard-panel extra"><div className="panel-heading"><div><h2>{tr("Operations & cash receipts")}</h2><p className="muted">{tr("Recorded payments over the previous seven days")}</p></div><input aria-label={tr("Report date")} type="date" value={date} onChange={e => e.target.value && setDate(e.target.value)} /></div><div className="bar-chart">{days.map((d, i) => <div key={d}><small>{money(values[i])}</small><div className="bar-track"><div style={{
            height: `${values[i] / max * 100}%`
          }} /></div><small>{dateLabel(d)}</small></div>)}</div><div className="summary-strip"><div><strong>{arrivals.length}</strong>{" "}{tr("arrivals")}</div><div><strong>{departures.length}</strong>{" "}{tr("departures")}</div><div><strong>{money(values.reduce((a, b) => a + b, 0))}</strong>{" "}{tr("receipts")}</div></div><button className="secondary" onClick={() => exportCSV('cash-receipts', [[tr('Date'), 'MAD'], ...days.map((d, i) => [d, values[i]])])}>{tr("Export report CSV")}</button></section>;
}