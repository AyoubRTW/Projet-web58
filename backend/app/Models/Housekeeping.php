<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Housekeeping extends Model
{
    protected $fillable = [
        'room_id',
        'staff_id',
        'task',
        'date',
        'status'
    ];

    protected $casts = [
        'date' => 'date:Y-m-d'
    ];

    public function room()
    {
        return $this->belongsTo(Room::class);
    }

    public function staff()
    {
        return $this->belongsTo(Staff::class);
    }
}