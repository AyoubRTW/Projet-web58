import {render,screen} from '@testing-library/react';
import App from './App';
test('requires login before displaying management modules',()=>{
 localStorage.clear();
 render(<App/>);
 expect(screen.getByRole('heading',{name:'Sign in'})).toBeInTheDocument();
 expect(screen.getByLabelText('Email')).toBeInTheDocument();
 expect(screen.getByLabelText('Password')).toBeInTheDocument();
});

const reply=(status,body)=>({status,ok:status>=200&&status<300,text:async()=>JSON.stringify(body)});
const user={name:'Administrator',email:'demo@example.test',role:'admin'};
const permissions={pages:['rooms'],read:['rooms'],write:['rooms']};
afterEach(()=>{sessionStorage.clear();delete global.fetch;});
test('restores an authenticated session after refresh',async()=>{
 sessionStorage.setItem('hotel.session.token','demo-token');
 global.fetch=jest.fn(url=>Promise.resolve(url.endsWith('/session')?reply(200,{user,permissions}):reply(200,[])));
 render(<App/>);
 expect(await screen.findByRole('button',{name:'Sign out'})).toBeInTheDocument();
 expect(fetch).toHaveBeenCalledWith('/api/session',expect.objectContaining({headers:expect.objectContaining({Authorization:'Bearer demo-token'})}));
});
test('expired session returns to login and clears the token',async()=>{
 sessionStorage.setItem('hotel.session.token','expired-token');
 global.fetch=jest.fn().mockResolvedValue(reply(401,{message:'Unauthenticated.'}));
 render(<App/>);
 expect(await screen.findByRole('heading',{name:'Sign in'})).toBeInTheDocument();
 expect(sessionStorage.getItem('hotel.session.token')).toBeNull();
});
