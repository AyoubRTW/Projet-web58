import { tr } from "../i18n";
export const navigation = [['dashboard', '▦', 'Dashboard'], ['rooms', '▤', 'Rooms'], ['guests', '♙', 'Guests'], ['reservations', '▣', 'Reservations'], ['staff', '♧', 'Staff'], ['restaurant', '☕', 'Restaurant'], ['housekeeping', '◇', 'Housekeeping'], ['payments', '◇', 'Billing'], ['reports', '▥', 'Reports'], ['accounts','♙','Accounts']];
export default function Sidebar({
  page,
  onNavigate, allowed
}) {
  return <aside className="sidebar"><div className="brand"><span className="brand-icon">H</span><div>{tr("Hotel Management")}<small>{tr("OPERATIONS SUITE")}</small></div></div><p className="nav-label">{tr("WORKSPACE")}</p><nav aria-label={tr("Main navigation")}>{navigation.filter(([id])=>allowed.includes(id)).map(([id, icon, name]) => <button key={id} className={page === id ? 'nav-item active' : 'nav-item'} aria-current={page === id ? 'page' : undefined} onClick={() => onNavigate(id)}><span aria-hidden="true">{icon}</span>{tr(name)}</button>)}</nav><div className="sidebar-footer"><span className="online-dot" />{tr("Hotel workspace")}</div></aside>;
}