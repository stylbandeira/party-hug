<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('card_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('consumption_card_id')->constrained()->cascadeOnDelete();
            $table->string('type');
            $table->decimal('amount', 12, 2);
            $table->string('description')->nullable();
            $table->timestampTz('occurred_at');
            $table->timestamps();

            $table->index(['consumption_card_id', 'occurred_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('card_movements');
    }
};
