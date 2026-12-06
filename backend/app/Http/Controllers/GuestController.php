<?php

namespace App\Http\Controllers;

use App\Models\Guest;
use Illuminate\Http\Request;

class GuestController extends Controller
{
    public function index()
    {
        return response()->json(Guest::all());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'required|string|max:30'
        ]);

        return response()->json(
            Guest::create($data), 201
        );
    }

    public function show(Guest $guest)
    {
        return response()->json(
            $guest->load('reservations')
        );
    }

    public function update(Request $request, Guest $guest)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'required|string|max:30'
        ]);

        $guest->update($data);

        return response()->json($guest);
    }

    public function destroy(Guest $guest)
    {
        if ($guest->reservations()->exists()) {
            return response()->json([
                'message' => 'Guest has existing reservations.'
            ], 409);
        }

        $guest->delete();

        return response()->noContent();
    }
}