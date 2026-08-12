<?php

namespace App\Actions\Event;

use App\DTOs\Event\EventSummaryData;
use App\Enums\CardTransactionType;
use App\Enums\ConsumptionCardStatus;
use App\Models\Event;
use Brick\Math\BigDecimal;
use Illuminate\Support\Facades\DB;

final class ShowEventSummaryAction
{
    public function execute(Event $event): EventSummaryData
    {
        $cardIds = DB::table('consumption_cards')->where('event_id', $event->getKey())->select('id');

        $transactionTotals = DB::table('card_transactions')
            ->whereIn('consumption_card_id', $cardIds)
            ->whereIn('type', [CardTransactionType::Credit->value, CardTransactionType::Payment->value])
            ->selectRaw('type, COALESCE(SUM(amount), 0) AS total')
            ->groupBy('type')
            ->pluck('total', 'type');

        $totalConsumption = DB::table('consumption_transactions')
            ->whereIn('consumption_card_id', $cardIds)
            ->sum('total_amount');
        $amountPending = DB::table('consumption_cards')
            ->where('event_id', $event->getKey())
            ->sum('amount_due');
        $activeCards = DB::table('consumption_cards')
            ->where('event_id', $event->getKey())
            ->where('status', ConsumptionCardStatus::Active->value)
            ->count();

        return new EventSummaryData(
            // Ticket sales do not yet have a persistence model. They remain zero until that module is introduced.
            ticketsSold: 0,
            ticketRevenue: '0.00',
            creditsAdded: $this->money($transactionTotals->get(CardTransactionType::Credit->value)),
            totalConsumption: $this->money($totalConsumption),
            amountPaid: $this->money($transactionTotals->get(CardTransactionType::Payment->value)),
            amountPending: $this->money($amountPending),
            activeCards: $activeCards,
        );
    }

    private function money(mixed $amount): string
    {
        return (string) BigDecimal::of(is_numeric($amount) ? (string) $amount : '0')->toScale(2);
    }
}
