<?php

namespace App\Http\Controllers;

use App\Models\Room;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class RoomController extends Controller
{
    public function index()
    {
        return response()->json(Room::all());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'room_number' => 'required|string|max:255|unique:rooms',
            'room_type' => 'required|in:Single,Double,Suite',
            'price' => 'required|numeric|min:0.01|max:99999999.99',
            'status' => 'required|in:Available,Occupied,Maintenance'
        ]);

        $room = Room::create($data);

        return response()->json($room, 201);
    }

    public function show(Room $room)
    {
        return response()->json($room);
    }

    public function update(Request $request, Room $room)
    {
        $data = $request->validate([
            'room_number' => [
                'required',
                'string',
                'max:255',
                Rule::unique('rooms')->ignore($room->id)
            ],
            'room_type' => 'required|in:Single,Double,Suite',
            'price' => 'required|numeric|min:0.01|max:99999999.99',
            'status' => 'required|in:Available,Occupied,Maintenance'
        ]);

        if ($room->reservations()
            ->where('status', 'Checked in')->exists()
            && $data['status'] !== 'Occupied') {

            return response()->json([
                'message' => 'Room has an active guest.'
            ], 409);
        }

        $room->update($data);

        return response()->json($room);
    }

    public function destroy(Room $room)
    {
        if ($room->reservations()->exists()
            || $room->housekeepings()->exists()) {

            return response()->json([
                'message' => 'Room has associated records.'
            ], 409);
        }

        $room->delete();

        return response()->noContent();
    }
}