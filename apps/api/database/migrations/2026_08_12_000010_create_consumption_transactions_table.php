<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('consumption_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('consumption_card_id')->constrained()->cascadeOnDelete();
            $table->foreignId('event_product_id')->constrained()->restrictOnDelete();
            $table->unsignedInteger('quantity');
            $table->decimal('unit_price', 12, 2);
            $table->decimal('total_amount', 12, 2);
            $table->timestampTz('occurred_at');
            $table->timestamps();

            $table->index(['consumption_card_id', 'occurred_at']);
            $table->index(['event_product_id', 'occurred_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('consumption_transactions');
    }
};
