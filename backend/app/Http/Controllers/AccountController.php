<?php
namespace App\Http\Controllers;
use App\Models\User;
use App\Support\HotelAccess;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
class AccountController extends Controller {
 private function admin(Request $request): void {abort_unless($request->user()->role==='admin',403);}
 public function index(Request $request){$this->admin($request);return User::all(['id','name','email','role']);}
 public function store(Request $request){$this->admin($request);$data=$request->validate(['name'=>'required|string|max:255','email'=>'required|email|max:255|unique:users','role'=>['required',Rule::in(HotelAccess::ROLES)],'password'=>'required|string|min:12|max:72']);return response()->json(User::create($data),201);}
 public function update(Request $request,User $account){$this->admin($request);$data=$request->validate(['role'=>['required',Rule::in(HotelAccess::ROLES)],'password'=>'sometimes|nullable|string|min:12|max:72']);abort_if($account->id===$request->user()->id,409,'Use your own password settings; you cannot change your own role.');if(empty($data['password']))unset($data['password']);$account->update($data);$account->tokens()->delete();return response()->json($account);}
}
