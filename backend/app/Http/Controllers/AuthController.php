<?php
namespace App\Http\Controllers;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Hash,Password};
use Illuminate\Auth\Events\PasswordReset;
use App\Models\User;
use App\Support\HotelAccess;
class AuthController extends Controller {
 public function login(Request $request) {
  $data=$request->validate(['email'=>'required|email','password'=>'required|string']);
  $user=User::where('email',$data['email'])->first();
  if (!$user || !Hash::check($data['password'],$user->password)) return response()->json(['message'=>'Invalid credentials.'],401);
  abort_unless(in_array($user->role,HotelAccess::ROLES,true),403,'Access denied.');
  return response()->json(['token'=>$user->createToken('hotel-web',['*'],now()->addHours(8))->plainTextToken,'user'=>$user,'permissions'=>HotelAccess::permissions($user->role)]);
 }
 public function logout(Request $request) { $request->user()->currentAccessToken()->delete(); return response()->noContent(); }
 public function forgot(Request $request) {
  $data=$request->validate(['email'=>'required|email']);
  Password::sendResetLink($data);
  return response()->json(['message'=>'If an account exists, a reset link will be sent.']);
 }
 public function reset(Request $request) {
  $data=$request->validate(['email'=>'required|email','token'=>'required|string','password'=>'required|string|min:12|max:72|confirmed']);
  $status=Password::reset($data,function(User $user,string $password){$user->forceFill(['password'=>Hash::make($password),'remember_token'=>\Illuminate\Support\Str::random(60)])->save();$user->tokens()->delete();event(new PasswordReset($user));});
  return $status===Password::PASSWORD_RESET ? response()->json(['message'=>'Password reset successfully.']) : response()->json(['message'=>__($status)],422);
 }
 public function change(Request $request) {
  $data=$request->validate(['current_password'=>'required|string','password'=>'required|string|min:12|max:72|confirmed']);
  $user=$request->user();abort_unless(Hash::check($data['current_password'],$user->password),422,'Current password is incorrect.');$user->update(['password'=>$data['password']]);$user->tokens()->where('id','!=',$user->currentAccessToken()->id)->delete();
  return response()->json(['message'=>'Password updated.']);
 }
}
