import { request, loadData } from './api';
const reply=(status,body)=>({status,ok:status>=200&&status<300,text:async()=>body});
beforeEach(()=>{global.fetch=jest.fn();});
afterEach(()=>{delete global.fetch;});
test('accepts empty 204 logout response',async()=>{fetch.mockResolvedValue(reply(204,''));await expect(request('logout','token','POST')).resolves.toBeNull();});
test('reports the endpoint for empty collection responses',async()=>{fetch.mockResolvedValue(reply(200,''));await expect(request('guests','token')).rejects.toThrow('GET /api/guests: Empty response');});
test('loads empty JSON collections',async()=>{fetch.mockResolvedValue(reply(200,'[]'));const data=await loadData('token');expect(Object.values(data)).toEqual([[],[],[],[],[],[],[]]);});
test('reports HTTP validation failures',async()=>{fetch.mockResolvedValue(reply(422,'{"message":"Invalid data"}'));await expect(request('rooms','token','POST',{})).rejects.toThrow('Invalid data');});
test('reports malformed JSON',async()=>{fetch.mockResolvedValue(reply(200,'<html>'));await expect(request('rooms','token')).rejects.toThrow('Invalid JSON response');});
