<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\Reservation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    public function index()
    {
        return response()->json(
            Payment::with('reservation.guest')->get()
        );
    }

    public function show(Payment $payment)
    {
        return response()->json(
            $payment->load('reservation.guest')
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'reservation_id' => 'required|exists:reservations,id',
            'amount' => 'required|numeric|min:0.01|max:99999999.99|decimal:0,2',
            'method' => 'required|in:Cash,Card,Transfer',
            'date' => 'required|date_format:Y-m-d|before_or_equal:today'
        ]);

        return DB::transaction(function () use ($data) {

            $reservation = Reservation::lockForUpdate()
                ->findOrFail($data['reservation_id']);

            if ($reservation->status === 'Cancelled') {
                return response()->json([
                    'message' => 'Cannot pay for a cancelled reservation.'
                ], 409);
            }

            $nights = (int) $reservation->check_in
                ->diffInDays($reservation->check_out);

            $rateInCents = (int) round(
                $reservation->nightly_rate * 100
            );

            $total = $nights * $rateInCents;

            $paid = (int) round(
                $reservation->payments()->sum('amount') * 100
            );

            $amount = (int) round($data['amount'] * 100);

            $balance = $total - $paid;

            if ($amount > $balance) {
                return response()->json([
                    'message' => 'Payment exceeds outstanding balance.',
                    'remaining_balance' => $balance / 100
                ], 422);
            }

            $payment = Payment::create($data);

            return response()->json([
                'payment' => $payment,
                'total_amount' => $total / 100,
                'total_paid' => ($paid + $amount) / 100,
                'remaining_balance' => ($balance - $amount) / 100
            ], 201);
        });
    }

    public function summary(Reservation $reservation)
    {
        $nights = (int) $reservation->check_in
            ->diffInDays($reservation->check_out);

        $total = round(
            $nights * $reservation->nightly_rate, 2
        );

        $paid = round(
            $reservation->payments()->sum('amount'), 2
        );

        $balance = round($total - $paid, 2);

        return response()->json([
            'reservation_id' => $reservation->id,
            'nights' => $nights,
            'nightly_rate' => $reservation->nightly_rate,
            'total_amount' => $total,
            'total_paid' => $paid,
            'remaining_balance' => $balance,
            'payment_status' => $balance <= 0
                ? 'Paid'
                : ($paid > 0 ? 'Partially paid' : 'Unpaid')
        ]);
    }

    public function update(Request $request, Payment $payment)
    {
        return response()->json([
            'message' => 'Recorded payments cannot be modified.'
        ], 403);
    }

    public function destroy(Payment $payment)
    {
        return response()->json([
            'message' => 'Recorded payments cannot be deleted.'
        ], 403);
    }
}