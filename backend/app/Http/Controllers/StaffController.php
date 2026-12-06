<?php
namespace App\Http\Controllers;
use App\Models\Staff;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
class StaffController extends Controller {
 public function index() { return response()->json(Staff::all()); }
 public function show(Staff $staff) { return response()->json($staff); }
 private function validated(Request $request, ?Staff $record=null) { return $request->validate(['name'=>'required|string|max:255','role'=>'required|in:Receptionist,Housekeeper,Manager,Restaurant,Maintenance','shift'=>'required|in:Morning,Evening,Night','status'=>'required|in:Active,On leave']); }
 public function store(Request $request) { return response()->json(Staff::create($this->validated($request)),201); }
 public function update(Request $request,Staff $staff) {
  $data=$this->validated($request,$staff); 
  $staff->update($data); return response()->json($staff->fresh());
 }
 public function destroy(Staff $staff) { if ($staff->housekeepings()->exists()) return response()->json(['message'=>'This record cannot be deleted.'],409); $staff->delete(); return response()->noContent(); }
}
