<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Staff extends Model
{
    protected $table = 'staff';

    protected $fillable = [
        'name',
        'role',
        'shift',
        'status'
    ];

    public function housekeepings()
    {
        return $this->hasMany(Housekeeping::class);
    }
}
