<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('impersonation_sessions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('access_token_id')->nullable()->constrained('personal_access_tokens')->nullOnDelete();
            $table->foreignId('actor_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('company_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->string('status', 20);
            $table->string('denial_reason')->nullable();
            $table->timestampTz('started_at');
            $table->timestampTz('ended_at')->nullable();
            $table->ipAddress('start_ip')->nullable();
            $table->text('start_user_agent')->nullable();
            $table->ipAddress('end_ip')->nullable();
            $table->text('end_user_agent')->nullable();
            $table->timestampsTz();
            $table->index(['access_token_id', 'status', 'ended_at']);
            $table->index(['actor_id', 'company_id', 'started_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('impersonation_sessions');
    }
};
