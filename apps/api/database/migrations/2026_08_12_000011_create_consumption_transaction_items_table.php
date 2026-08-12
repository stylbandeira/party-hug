<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('consumption_transaction_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('consumption_transaction_id')->constrained()->cascadeOnDelete();
            $table->foreignId('event_product_id')->constrained()->restrictOnDelete();
            $table->unsignedInteger('quantity');
            $table->decimal('unit_price', 12, 2);
            $table->decimal('total_amount', 12, 2);
            $table->timestamps();

            $table->index(['consumption_transaction_id', 'event_product_id']);
        });

        DB::table('consumption_transactions')->orderBy('id')->each(function (object $transaction): void {
            DB::table('consumption_transaction_items')->insert([
                'consumption_transaction_id' => $transaction->id,
                'event_product_id' => $transaction->event_product_id,
                'quantity' => $transaction->quantity,
                'unit_price' => $transaction->unit_price,
                'total_amount' => $transaction->total_amount,
                'created_at' => $transaction->created_at,
                'updated_at' => $transaction->updated_at,
            ]);
        });

        Schema::table('consumption_transactions', function (Blueprint $table) {
            $table->dropIndex(['event_product_id', 'occurred_at']);
            $table->dropForeign(['event_product_id']);
            $table->dropColumn(['event_product_id', 'quantity', 'unit_price']);
        });
    }

    public function down(): void
    {
        Schema::table('consumption_transactions', function (Blueprint $table) {
            $table->foreignId('event_product_id')->nullable()->constrained()->restrictOnDelete();
            $table->unsignedInteger('quantity')->nullable();
            $table->decimal('unit_price', 12, 2)->nullable();
        });

        $firstItems = DB::table('consumption_transaction_items')
            ->orderBy('id')
            ->get()
            ->unique('consumption_transaction_id');
        foreach ($firstItems as $item) {
            DB::table('consumption_transactions')->where('id', $item->consumption_transaction_id)->update([
                'event_product_id' => $item->event_product_id,
                'quantity' => $item->quantity,
                'unit_price' => $item->unit_price,
            ]);
        }

        Schema::dropIfExists('consumption_transaction_items');
    }
};
