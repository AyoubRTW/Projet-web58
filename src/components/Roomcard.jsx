import { tr } from "../i18n";
import { money } from '../data';
export default function Roomcard({
  room
}) {
  return <article className="room-card"><div className="room-icon">▤</div><div><strong>{tr("Room")}{" "}{room.room_number}</strong><p>{tr(room.room_type)} · {money(room.price)}{" "}{tr("/ night")}</p></div><span className={'badge ' + room.status.toLowerCase()}>{tr(room.status)}</span></article>;
}