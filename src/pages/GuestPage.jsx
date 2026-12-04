import EntityPage from '../components/EntityPage';
const fields=[{key:'name',label:'Full name'},{key:'email',label:'Email',type:'email'},{key:'phone',label:'Phone',type:'tel'}];
export default function GuestPage(props){return <EntityPage {...props} title="Guests" description="Keep guest contact information organized." fields={fields} columns={fields}/>}
