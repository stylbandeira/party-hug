<?php

use App\Enums\SellerOrderStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('seller_orders', function (Blueprint $table): void {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->foreignId('company_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('event_id')->constrained('events')->restrictOnDelete();
            $table->foreignId('seller_id')->constrained('users')->restrictOnDelete();
            $table->string('idempotency_key', 100);
            $table->enum('status', array_column(SellerOrderStatus::cases(), 'value'))->default(SellerOrderStatus::PendingPayment->value)->index();
            $table->decimal('total_amount', 12, 2);
            $table->timestampTz('expires_at')->index();
            $table->timestamps();
            $table->unique(['event_id', 'seller_id', 'idempotency_key']);
            $table->index(['event_id', 'status']);
        });

        Schema::create('seller_order_items', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('seller_order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('event_product_id')->constrained()->restrictOnDelete();
            $table->string('product_name');
            $table->unsignedInteger('quantity');
            $table->decimal('unit_price', 12, 2);
            $table->decimal('total_amount', 12, 2);
            $table->timestamps();
            $table->unique(['seller_order_id', 'event_product_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('seller_order_items');
        Schema::dropIfExists('seller_orders');
    }
};
