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
    Schema::create('housekeepings', function (Blueprint $table) {
        $table->id();

        $table->foreignId('room_id')
            ->constrained('rooms')
            ->restrictOnDelete();

        $table->foreignId('staff_id')
            ->constrained('staff')
            ->restrictOnDelete();

        $table->string('task');
        $table->date('date');

        $table->enum('status', [
            'Pending',
            'In progress',
            'Completed'
        ])->default('Pending');

        $table->timestamps();
    });
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('housekeepings');
    }
};
