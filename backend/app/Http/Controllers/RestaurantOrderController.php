<?php
namespace App\Http\Controllers;
use App\Models\RestaurantOrder;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
class RestaurantOrderController extends Controller {
 public function index() { return response()->json(RestaurantOrder::all()); }
 public function show(RestaurantOrder $restaurantOrder) { return response()->json($restaurantOrder); }
 private function validated(Request $request, ?RestaurantOrder $record=null) { return $request->validate(['item'=>'required|string|max:255','quantity'=>'required|integer|min:1','price'=>'required|numeric|min:0.01|max:99999999.99|decimal:0,2','status'=>'required|in:Pending,Preparing,Served,Paid,Cancelled']); }
 public function store(Request $request) { return response()->json(RestaurantOrder::create($this->validated($request)),201); }
 public function update(Request $request,RestaurantOrder $restaurantOrder) {
  $data=$this->validated($request,$restaurantOrder); if ($restaurantOrder->status==='Paid') return response()->json(['message'=>'This record cannot be modified in its current state.'],409);
  $restaurantOrder->update($data); return response()->json($restaurantOrder->fresh());
 }
 public function destroy(RestaurantOrder $restaurantOrder) { if ($restaurantOrder->status==='Paid') return response()->json(['message'=>'This record cannot be deleted.'],409); $restaurantOrder->delete(); return response()->noContent(); }
}
