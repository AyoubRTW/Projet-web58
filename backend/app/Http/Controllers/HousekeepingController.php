<?php

namespace App\Http\Controllers;

use App\Models\Housekeeping;
use Illuminate\Http\Request;

class HousekeepingController extends Controller
{
    public function index()
    {
        return response()->json(
            Housekeeping::with(['room', 'staff'])->get()
        );
    }

    private function validateTask(Request $request)
    {
        return $request->validate([
            'room_id' => 'required|exists:rooms,id',
            'staff_id' => 'required|exists:staff,id',
            'task' => 'required|string|max:255',
            'date' => 'required|date_format:Y-m-d',
            'status' => 'required|in:Pending,In progress,Completed'
        ]);
    }

    public function store(Request $request)
    {
        $task = Housekeeping::create(
            $this->validateTask($request)
        );

        return response()->json($task, 201);
    }

    public function show(Housekeeping $housekeeping)
    {
        return response()->json(
            $housekeeping->load(['room', 'staff'])
        );
    }

    public function update(
        Request $request,
        Housekeeping $housekeeping
    ) {
        $housekeeping->update(
            $this->validateTask($request)
        );

        return response()->json($housekeeping);
    }

    public function destroy(Housekeeping $housekeeping)
    {
        $housekeeping->delete();

        return response()->noContent();
    }
}