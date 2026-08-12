<?php

namespace Tests\Feature;

use App\Enums\CardTransactionType;
use App\Models\CardTransaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use LogicException;
use Tests\TestCase;

class CardTransactionLedgerTest extends TestCase
{
    use RefreshDatabase;

    public function test_ledger_supports_all_audit_transaction_types_and_metadata(): void
    {
        foreach (CardTransactionType::cases() as $type) {
            $creator = User::factory()->admin()->create();
            $transaction = CardTransaction::factory()->create([
                'type' => $type,
                'reference_type' => 'consumption_transaction',
                'reference_id' => 42,
                'metadata' => ['origin' => 'api'],
                'created_by' => $creator->id,
            ]);

            $this->assertSame($type, $transaction->type);
            $this->assertSame(['origin' => 'api'], $transaction->metadata);
            $this->assertTrue($transaction->creator->is($creator));
        }
    }

    public function test_ledger_entries_cannot_be_changed_or_deleted(): void
    {
        $transaction = CardTransaction::factory()->create();

        try {
            $transaction->update(['description' => 'Alterado']);
            $this->fail('A ledger entry was updated.');
        } catch (LogicException) {
            $this->addToAssertionCount(1);
        }

        $this->expectException(LogicException::class);
        $transaction->delete();
    }
}
