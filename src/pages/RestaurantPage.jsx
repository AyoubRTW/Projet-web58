import EntityPage from '../components/EntityPage';
import {money} from '../data';
const fields=[{key:'item',label:'Order item'},{key:'quantity',label:'Quantity',type:'number',min:1,step:1},{key:'price',label:'Unit price (MAD)',type:'number',min:0,step:0.01},{key:'status',label:'Status',options:['Pending','Preparing','Served','Paid','Cancelled']}];
export default function RestaurantPage(props){return <EntityPage {...props} title="Restaurant" description="Track food and beverage orders and their totals." fields={fields} columns={[...fields.slice(0,2),{key:'price',label:'Unit price',render:r=>money(r.price)},{key:'total',label:'Total',render:r=>money(r.price*r.quantity)},fields[3]]}/>}
