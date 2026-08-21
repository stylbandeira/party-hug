<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->string('category')->nullable()->after('description');
            $table->unsignedInteger('category_order')->default(0)->after('category');
            $table->index(['company_id', 'category_order', 'category']);
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->dropIndex(['products_company_id_category_order_category_index']);
            $table->dropColumn(['category', 'category_order']);
        });
    }
};
