<?php

use App\Enums\SellerInvitationStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('seller_invitations', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('company_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('seller_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('sender_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('event_id')->nullable()->constrained('events')->nullOnDelete();
            $table->string('email')->index();
            $table->enum('status', array_column(SellerInvitationStatus::cases(), 'value'))->default(SellerInvitationStatus::Pending->value)->index();
            $table->timestampTz('expires_at')->nullable();
            $table->timestampTz('responded_at')->nullable();
            $table->timestampTz('cancelled_at')->nullable();
            $table->timestamps();
            $table->index(['company_id', 'email', 'status']);
        });

        Schema::create('company_seller', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('company_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('seller_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('invitation_id')->nullable()->constrained('seller_invitations')->nullOnDelete();
            $table->foreignId('added_by')->constrained('users')->restrictOnDelete();
            $table->boolean('is_active')->default(true)->index();
            $table->timestampTz('removed_at')->nullable();
            $table->timestamps();
            $table->unique(['company_id', 'seller_id']);
        });

        Schema::create('event_seller_assignments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('event_id')->constrained('events')->restrictOnDelete();
            $table->foreignId('seller_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('assigned_by')->constrained('users')->restrictOnDelete();
            $table->boolean('is_active')->default(true)->index();
            $table->timestampTz('removed_at')->nullable();
            $table->timestamps();
            $table->unique(['event_id', 'seller_id']);
        });

        Schema::create('notifications', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('type');
            $table->morphs('notifiable');
            $table->text('data');
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('event_seller_assignments');
        Schema::dropIfExists('company_seller');
        Schema::dropIfExists('seller_invitations');
    }
};
