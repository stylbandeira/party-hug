<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('consumption_transactions', function (Blueprint $table): void {
            $table->uuid('public_id')->nullable()->unique();
            $table->foreignId('client_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->foreignId('seller_order_id')->nullable()->unique()->constrained()->restrictOnDelete();
            $table->foreignId('seller_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->foreignId('event_id')->nullable()->constrained()->restrictOnDelete();
            $table->foreignId('company_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->decimal('balance_used', 12, 2)->default(0);
            $table->decimal('excess_amount', 12, 2)->default(0);
            $table->string('initial_status', 30)->default('pending');
            $table->string('final_status', 30)->default('approved')->index();
        });
        Schema::table('checkout_sessions', function (Blueprint $table): void {
            $table->string('last_failure_reason')->nullable();
            $table->timestampTz('failed_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('checkout_sessions', function (Blueprint $table): void {
            $table->dropColumn(['last_failure_reason', 'failed_at']);
        });
        Schema::table('consumption_transactions', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('client_id');
            $table->dropConstrainedForeignId('seller_order_id');
            $table->dropConstrainedForeignId('seller_id');
            $table->dropConstrainedForeignId('event_id');
            $table->dropConstrainedForeignId('company_id');
            $table->dropColumn(['public_id', 'balance_used', 'excess_amount', 'initial_status', 'final_status']);
        });
    }
};
