import axios from 'axios';
jest.mock('axios', () => ({request: jest.fn()}));
import { request, loadData } from './api';
const reply=(status,body)=>({status,data:body});
beforeEach(()=>{axios.request.mockReset();});
test('accepts empty 204 logout response',async()=>{axios.request.mockResolvedValue(reply(204,''));await expect(request('logout','token','POST')).resolves.toBeNull();});
test('reports the endpoint for empty collection responses',async()=>{axios.request.mockResolvedValue(reply(200,''));await expect(request('guests','token')).rejects.toThrow('GET /api/guests: Empty response');});
test('loads empty JSON collections',async()=>{axios.request.mockResolvedValue(reply(200,'[]'));const data=await loadData('token');expect(Object.values(data)).toEqual([[],[],[],[],[],[],[]]);});
test('reports HTTP validation failures',async()=>{axios.request.mockResolvedValue(reply(422,'{"message":"Invalid data"}'));await expect(request('rooms','token','POST',{})).rejects.toThrow('Invalid data');});
test('reports malformed JSON',async()=>{axios.request.mockResolvedValue(reply(200,'<html>'));await expect(request('rooms','token')).rejects.toThrow('Invalid JSON response');});

test('passes JSON body and bearer token to Axios', async()=>{
 axios.request.mockResolvedValue(reply(201,'{"id":1}'));
 await expect(request('rooms','token','POST',{price:250})).resolves.toEqual({id:1});
 expect(axios.request).toHaveBeenCalledWith(expect.objectContaining({url:'/api/rooms',method:'POST',data:{price:250},headers:expect.objectContaining({Authorization:'Bearer token','Content-Type':'application/json'})}));
});
