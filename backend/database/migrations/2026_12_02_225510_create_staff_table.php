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
    Schema::create('staff', function (Blueprint $table) {
        $table->id();
        $table->string('name');

        $table->enum('role', [
            'Receptionist',
            'Housekeeper',
            'Manager',
            'Restaurant',
            'Maintenance'
        ]);

        $table->enum('shift', [
            'Morning', 'Evening', 'Night'
        ]);

        $table->enum('status', [
            'Active', 'On leave'
        ])->default('Active');

        $table->timestamps();
    });
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('staff');
    }
};
