<?php

namespace App\Actions\Event;

use App\DTOs\Event\CardReportData;
use App\Enums\CardTransactionType;
use App\Models\Event;
use Brick\Math\BigDecimal;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

final class ListEventCardReportAction
{
    /** @return Collection<int, CardReportData> */
    public function execute(Event $event): Collection
    {
        $credits = DB::table('card_transactions')
            ->selectRaw('consumption_card_id, SUM(amount) AS total')
            ->where('type', CardTransactionType::Credit->value)
            ->groupBy('consumption_card_id');
        $payments = DB::table('card_transactions')
            ->selectRaw('consumption_card_id, SUM(amount) AS total')
            ->where('type', CardTransactionType::Payment->value)
            ->groupBy('consumption_card_id');
        $consumption = DB::table('consumption_transactions')
            ->selectRaw('consumption_card_id, SUM(total_amount) AS total')
            ->groupBy('consumption_card_id');

        return DB::table('consumption_cards as cards')
            ->join('users', 'users.id', '=', 'cards.user_id')
            ->leftJoinSub($credits, 'credits', 'credits.consumption_card_id', '=', 'cards.id')
            ->leftJoinSub($payments, 'payments', 'payments.consumption_card_id', '=', 'cards.id')
            ->leftJoinSub($consumption, 'consumption', 'consumption.consumption_card_id', '=', 'cards.id')
            ->where('cards.event_id', $event->getKey())
            ->orderBy('users.name')
            ->orderBy('cards.code')
            ->select([
                'cards.id as card_id', 'cards.code as card_code', 'cards.credit_balance as balance',
                'users.id as client_id', 'users.name as client_name', 'users.cpf as client_cpf',
                'credits.total as credit_received', 'payments.total as amount_paid', 'consumption.total as consumed',
            ])
            ->get()
            ->map(fn (object $row): CardReportData => new CardReportData(
                cardId: (int) $row->card_id,
                cardCode: (string) $row->card_code,
                clientId: (int) $row->client_id,
                clientName: (string) $row->client_name,
                clientCpf: is_string($row->client_cpf) ? $row->client_cpf : null,
                creditReceived: $this->money($row->credit_received),
                consumed: $this->money($row->consumed),
                amountPaid: $this->money($row->amount_paid),
                balance: $this->money($row->balance),
            ));
    }

    private function money(mixed $amount): string
    {
        return (string) BigDecimal::of(is_numeric($amount) ? (string) $amount : '0')->toScale(2);
    }
}
