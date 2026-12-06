<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RestaurantOrder extends Model
{
    protected $fillable = [
        'item',
        'quantity',
        'price',
        'status'
    ];

    protected $appends = ['total'];

    public function getTotalAttribute()
    {
        return $this->quantity * $this->price;
    }
}