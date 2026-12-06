<?php

namespace App\Http\Controllers;

use App\Models\Reservation;
use App\Models\Room;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReservationController extends Controller
{
    public function index()
    {
        return response()->json(
            Reservation::with(['guest', 'room'])->get()
        );
    }

    public function show(Reservation $reservation)
    {
        return response()->json(
            $reservation->load(['guest', 'room', 'payments'])
        );
    }

    private function validateReservation(Request $request)
    {
        return $request->validate([
            'guest_id' => 'required|exists:guests,id',
            'room_id' => 'required|exists:rooms,id',
            'check_in' => 'required|date_format:Y-m-d',
            'check_out' => 'required|date_format:Y-m-d|after:check_in'
        ]);
    }

    private function hasConflict($data, $excludeId = null)
    {
        $query = Reservation::where('room_id', $data['room_id'])
            ->whereIn('status', ['Confirmed', 'Checked in'])
            ->where('check_in', '<', $data['check_out'])
            ->where('check_out', '>', $data['check_in']);

        if ($excludeId !== null) {
            $query->where('id', '!=', $excludeId);
        }

        return $query->exists();
    }

    public function store(Request $request)
    {
        $data = $this->validateReservation($request);

        return DB::transaction(function () use ($data) {

            $room = Room::lockForUpdate()
                ->findOrFail($data['room_id']);

            if ($room->status === 'Maintenance') {
                return response()->json([
                    'message' => 'Room is under maintenance.'
                ], 409);
            }

            if ($this->hasConflict($data)) {
                return response()->json([
                    'message' => 'Room is already booked for these dates.'
                ], 409);
            }

            $data['status'] = 'Confirmed';
            $data['nightly_rate'] = $room->price;

            $reservation = Reservation::create($data);

            return response()->json($reservation, 201);
        });
    }

    public function update(
        Request $request,
        Reservation $reservation
    ) {
        $data = $this->validateReservation($request);

        return DB::transaction(function () use ($data, $reservation) {

            $room = Room::lockForUpdate()
                ->findOrFail($data['room_id']);

            $reservation = Reservation::lockForUpdate()
                ->findOrFail($reservation->id);

            if ($reservation->status !== 'Confirmed') {
                return response()->json([
                    'message' => 'Only confirmed reservations can be modified.'
                ], 409);
            }

            if ($reservation->payments()->exists()) {
                return response()->json([
                    'message' => 'Reservations with payments cannot be modified.'
                ], 409);
            }

            if ($room->status === 'Maintenance'
                || $this->hasConflict($data, $reservation->id)) {

                return response()->json([
                    'message' => 'Room is unavailable.'
                ], 409);
            }

            if ($reservation->room_id != $room->id) {
                $data['nightly_rate'] = $room->price;
            }

            $reservation->update($data);

            return response()->json($reservation);
        });
    }

    public function checkIn(Reservation $reservation)
    {
        return DB::transaction(function () use ($reservation) {

            $room = Room::lockForUpdate()
                ->findOrFail($reservation->room_id);

            $reservation = Reservation::lockForUpdate()
                ->findOrFail($reservation->id);

            if ($reservation->room_id != $room->id
                || $reservation->status !== 'Confirmed'
                || $room->status !== 'Available') {

                return response()->json([
                    'message' => 'Check-in is not possible.'
                ], 409);
            }

            if (now()->toDateString() < $reservation->check_in->format('Y-m-d')
                || now()->toDateString() >= $reservation->check_out->format('Y-m-d')) {

                return response()->json([
                    'message' => 'Check-in is outside the reservation dates.'
                ], 409);
            }

            if ($room->reservations()
                ->where('status', 'Checked in')->exists()) {

                return response()->json([
                    'message' => 'Room already has an active guest.'
                ], 409);
            }

            $reservation->update([
                'status' => 'Checked in'
            ]);

            $room->update([
                'status' => 'Occupied'
            ]);

            return response()->json($reservation);
        });
    }

    public function checkOut(Reservation $reservation)
    {
        return DB::transaction(function () use ($reservation) {

            $room = Room::lockForUpdate()
                ->findOrFail($reservation->room_id);

            $reservation = Reservation::lockForUpdate()
                ->findOrFail($reservation->id);

            if ($reservation->room_id != $room->id
                || $reservation->status !== 'Checked in') {

                return response()->json([
                    'message' => 'Check-out is not possible.'
                ], 409);
            }

            $reservation->update([
                'status' => 'Checked out'
            ]);

            $room->update([
                'status' => 'Available'
            ]);

            return response()->json($reservation);
        });
    }

    public function cancel(Reservation $reservation)
    {
        return DB::transaction(function () use ($reservation) {

            $reservation = Reservation::lockForUpdate()
                ->findOrFail($reservation->id);

            if ($reservation->status !== 'Confirmed') {
                return response()->json([
                    'message' => 'Only confirmed reservations can be cancelled.'
                ], 409);
            }

            if ($reservation->payments()->exists()) {
                return response()->json([
                    'message' => 'Refund required before cancellation.'
                ], 409);
            }

            $reservation->update([
                'status' => 'Cancelled'
            ]);

            return response()->json($reservation);
        });
    }

    public function destroy(Reservation $reservation)
    {
        return DB::transaction(function () use ($reservation) {

            $reservation = Reservation::lockForUpdate()
                ->findOrFail($reservation->id);

            if ($reservation->status !== 'Cancelled'
                || $reservation->payments()->exists()) {

                return response()->json([
                    'message' => 'This reservation cannot be deleted.'
                ], 409);
            }

            $reservation->delete();

            return response()->noContent();
        });
    }
}