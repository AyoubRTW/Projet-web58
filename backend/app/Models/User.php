<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
class User extends Authenticatable {
 use HasApiTokens, HasFactory, Notifiable;
 protected $fillable=['name','email','password','role'];
 protected $hidden=['password','remember_token'];
 public function sendPasswordResetNotification($token): void {
  \Illuminate\Auth\Notifications\ResetPassword::createUrlUsing(fn($user,$token)=>rtrim(config('hotel.frontend_url'),'/').'/?'.http_build_query(['reset_token'=>$token,'email'=>$user->email]));
  $this->notify(new \Illuminate\Auth\Notifications\ResetPassword($token));
 }
 protected function casts(): array {return ['email_verified_at'=>'datetime','password'=>'hashed'];}
}
