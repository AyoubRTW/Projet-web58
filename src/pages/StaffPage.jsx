import EntityPage from '../components/EntityPage';
const fields=[{key:'name',label:'Full name'},{key:'role',label:'Role',options:['Receptionist','Housekeeper','Manager','Restaurant','Maintenance']},{key:'shift',label:'Shift',options:['Morning','Evening','Night']},{key:'status',label:'Status',options:['Active','On leave']}];
export default function StaffPage(props){return <EntityPage {...props} title="Staff" description="Manage employees, roles and work shifts." fields={fields} columns={fields}/>}
