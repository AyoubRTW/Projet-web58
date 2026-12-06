<?php
namespace Tests\Feature;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;
class HotelApiTest extends TestCase {
 use RefreshDatabase;
 protected function beforeRefreshingDatabase(): void { if (config("database.default") !== "sqlite" || config("database.connections.sqlite.database") !== ":memory:") throw new \RuntimeException("Run this test using SQLite :memory: only."); }
 public function test_login_and_room_crud(): void {
  $this->getJson('/api/rooms')->assertUnauthorized();
  User::create(['name'=>'Test Admin','role'=>'admin','email'=>'admin@example.test','password'=>Hash::make('Test-password-123')]);
  $this->postJson('/api/login',['email'=>'admin@example.test','password'=>'wrong'])->assertUnauthorized();
  $token=$this->postJson('/api/login',['email'=>'admin@example.test','password'=>'Test-password-123'])->assertOk()->json('token');
  $headers=['Authorization'=>'Bearer '.$token];
  $room=['room_number'=>'101','room_type'=>'Single','price'=>250,'status'=>'Available'];
  $id=$this->postJson('/api/rooms',$room,$headers)->assertCreated()->json('id');
  $this->getJson('/api/rooms/'.$id,$headers)->assertOk()->assertJsonPath('room_number','101');
  $this->postJson('/api/rooms',$room,$headers)->assertUnprocessable();
  $room['price']=300;
  $this->putJson('/api/rooms/'.$id,$room,$headers)->assertOk();
  $this->assertDatabaseHas('rooms',['id'=>$id,'price'=>300]);
  $this->deleteJson('/api/rooms/'.$id,[],$headers)->assertNoContent();
  $this->assertDatabaseMissing('rooms',['id'=>$id]);
  $this->postJson('/api/logout',[],$headers)->assertNoContent();
  $this->app['auth']->forgetGuards();
  $this->getJson('/api/rooms',$headers)->assertUnauthorized();
 }
 public function test_all_dashboard_collections_return_json(): void {
  $admin=User::create(['name'=>'Admin','email'=>'admin@example.test','password'=>'Test-password-123','role'=>'admin']);
  $token=$this->postJson('/api/login',['email'=>$admin->email,'password'=>'Test-password-123'])->assertOk()->json('token');
  $headers=['Authorization'=>'Bearer '.$token];
  foreach (['rooms','guests','staff','restaurant-orders','housekeeping','reservations','payments'] as $endpoint) {
   $this->getJson('/api/'.$endpoint,$headers)->assertOk()->assertExactJson([]);
  }
  $id=$this->postJson('/api/staff',['name'=>'Employee','role'=>'Housekeeper','shift'=>'Morning','status'=>'Active'],$headers)->assertCreated()->json('id');
  $this->getJson('/api/staff/'.$id,$headers)->assertOk()->assertJsonPath('name','Employee');
  $this->postJson('/api/restaurant-orders',['item'=>'Tea','quantity'=>2,'price'=>20,'status'=>'Pending'],$headers)->assertCreated();
 }
 public function test_roles_and_account_management(): void {
  $admin=User::create(['name'=>'Admin','email'=>'admin@example.test','password'=>'Test-password-123','role'=>'admin']);
  \Laravel\Sanctum\Sanctum::actingAs($admin);
  $id=$this->postJson('/api/accounts',['name'=>'Restaurant','email'=>'restaurant@example.test','role'=>'restaurant','password'=>'Test-password-123'])->assertCreated()->json('id');
  $staff=User::findOrFail($id);
  \Laravel\Sanctum\Sanctum::actingAs($staff);
  $this->getJson('/api/accounts')->assertForbidden();
  $this->getJson('/api/rooms')->assertForbidden();
  $this->getJson('/api/restaurant-orders')->assertOk();
  $this->postJson('/api/restaurant-orders',['item'=>'Tea','quantity'=>2,'price'=>20,'status'=>'Pending'])->assertCreated();
 }
 public function test_reservations_and_payments(): void {
  $admin=User::create(['name'=>'Admin','email'=>'admin@example.test','password'=>'Test-password-123','role'=>'admin']);
  \Laravel\Sanctum\Sanctum::actingAs($admin);
  $room=$this->postJson('/api/rooms',['room_number'=>'201','room_type'=>'Double','price'=>400,'status'=>'Available'])->assertCreated()->json('id');
  $guest=$this->postJson('/api/guests',['name'=>'Guest','email'=>'guest@example.test','phone'=>'0600000000'])->assertCreated()->json('id');
  $booking=['room_id'=>$room,'guest_id'=>$guest,'check_in'=>now()->toDateString(),'check_out'=>now()->addDays(2)->toDateString()];
  $id=$this->postJson('/api/reservations',$booking)->assertCreated()->json('id');
  $this->postJson('/api/reservations',$booking)->assertStatus(409);
  $this->patchJson("/api/reservations/$id/check-in")->assertOk();
  $this->getJson("/api/rooms/$room")->assertJsonPath('status','Occupied');
  $payment=['reservation_id'=>$id,'amount'=>300,'method'=>'Cash','date'=>now()->toDateString()];
  $this->postJson('/api/payments',$payment)->assertCreated();
  $payment['amount']=501;
  $this->postJson('/api/payments',$payment)->assertUnprocessable();
  $this->getJson("/api/reservations/$id/billing")->assertOk()->assertJsonPath('remaining_balance',fn($value)=>(float)$value===500.0);
  $this->patchJson("/api/reservations/$id/check-out")->assertOk();
  $this->getJson("/api/rooms/$room")->assertJsonPath('status','Available');
 }
}
