<?php
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\{AuthController,AccountController,RoomController,GuestController,StaffController,RestaurantOrderController,HousekeepingController,ReservationController,PaymentController};
use App\Http\Middleware\HotelPermission;
Route::post('login',[AuthController::class,'login'])->middleware('throttle:5,1');
Route::post('forgot-password',[AuthController::class,'forgot'])->middleware('throttle:5,1');
Route::post('reset-password',[AuthController::class,'reset'])->middleware('throttle:5,1');
Route::middleware('auth:sanctum')->group(function(){
 Route::get('session',function(Request $request){
  $user=$request->user();
  abort_unless(in_array($user->role,\App\Support\HotelAccess::ROLES,true),403,'Access denied.');
  return response()->json(['user'=>$user,'permissions'=>\App\Support\HotelAccess::permissions($user->role)]);
 });
 Route::get('user',fn(Request $request)=>$request->user());
 Route::post('logout',[AuthController::class,'logout']);
 Route::post('change-password',[AuthController::class,'change'])->middleware('throttle:5,1');
 Route::apiResource('accounts',AccountController::class)->only(['index','store','update']);
 Route::apiResource('rooms',RoomController::class)->middleware(HotelPermission::class.':rooms');
 Route::apiResource('guests',GuestController::class)->middleware(HotelPermission::class.':guests');
 Route::apiResource('staff',StaffController::class)->parameters(['staff'=>'staff'])->middleware(HotelPermission::class.':staff');
 Route::apiResource('restaurant-orders',RestaurantOrderController::class)->middleware(HotelPermission::class.':restaurant');
 Route::apiResource('housekeeping',HousekeepingController::class)->parameters(['housekeeping'=>'housekeeping'])->middleware(HotelPermission::class.':housekeeping');
 Route::middleware(HotelPermission::class.':reservations')->group(function(){
  Route::apiResource('reservations',ReservationController::class);
  Route::patch('reservations/{reservation}/check-in',[ReservationController::class,'checkIn']);
  Route::patch('reservations/{reservation}/check-out',[ReservationController::class,'checkOut']);
  Route::patch('reservations/{reservation}/cancel',[ReservationController::class,'cancel']);
 });
 Route::apiResource('payments',PaymentController::class)->only(['index','show','store'])->middleware(HotelPermission::class.':payments');
 Route::get('reservations/{reservation}/billing',[PaymentController::class,'summary'])->middleware(HotelPermission::class.':payments');
});
