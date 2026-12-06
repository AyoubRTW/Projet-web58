<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    protected $fillable = [
        'reservation_id',
        'amount',
        'date',
        'method'
    ];

    protected $casts = [
        'date' => 'date:Y-m-d'
    ];

    public function reservation()
    {
        return $this->belongsTo(Reservation::class);
    }
}