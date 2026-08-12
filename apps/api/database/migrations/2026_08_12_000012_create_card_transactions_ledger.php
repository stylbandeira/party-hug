<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::rename('card_movements', 'card_transactions');

        Schema::table('card_transactions', function (Blueprint $table) {
            $table->string('reference_type')->nullable()->after('description');
            $table->unsignedBigInteger('reference_id')->nullable()->after('reference_type');
            $table->json('metadata')->nullable()->after('reference_id');
            $table->foreignId('created_by')->nullable()->after('metadata')->constrained('users')->nullOnDelete();
            $table->index(['reference_type', 'reference_id']);
        });
    }

    public function down(): void
    {
        Schema::table('card_transactions', function (Blueprint $table) {
            $table->dropForeign(['created_by']);
            $table->dropIndex(['reference_type', 'reference_id']);
            $table->dropColumn(['reference_type', 'reference_id', 'metadata', 'created_by']);
        });

        Schema::rename('card_transactions', 'card_movements');
    }
};
