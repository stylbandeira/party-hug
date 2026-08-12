<?php

use App\Enums\EventPaymentMode;
use App\Enums\EventStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->timestampTz('starts_at');
            $table->timestampTz('ends_at');
            $table->enum('payment_mode', array_column(EventPaymentMode::cases(), 'value'))
                ->default(EventPaymentMode::Prepaid->value);
            $table->enum('status', array_column(EventStatus::cases(), 'value'))
                ->default(EventStatus::Draft->value)
                ->index();
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->timestamps();

            $table->index('starts_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('events');
    }
};
