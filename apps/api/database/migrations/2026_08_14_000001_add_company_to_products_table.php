<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->dropUnique(['source', 'external_id']);
            $table->foreignId('company_id')->nullable()->after('id')->constrained('users')->cascadeOnDelete();
            $table->unique(['company_id', 'source', 'external_id']);
            $table->index(['company_id', 'name']);
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->dropUnique(['company_id', 'source', 'external_id']);
            $table->dropIndex(['company_id', 'name']);
            $table->dropConstrainedForeignId('company_id');
            $table->unique(['source', 'external_id']);
        });
    }
};
