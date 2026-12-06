<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
 public function up(): void
{
    Schema::create('restaurant_orders', function (Blueprint $table) {
        $table->id();
        $table->string('item');
        $table->unsignedInteger('quantity');
        $table->decimal('price', 10, 2);

        $table->enum('status', [
            'Pending',
            'Preparing',
            'Served',
            'Paid',
            'Cancelled'
        ])->default('Pending');

        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('restaurant_orders');
    }
};
