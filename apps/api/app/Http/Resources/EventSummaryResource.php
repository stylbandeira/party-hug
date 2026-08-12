<?php

namespace App\Http\Resources;

use App\DTOs\Event\EventSummaryData;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin EventSummaryData */
final class EventSummaryResource extends JsonResource
{
    /** @return array<string, int|string> */
    public function toArray(Request $request): array
    {
        return [
            'tickets_sold' => $this->ticketsSold,
            'ticket_revenue' => $this->ticketRevenue,
            'credits_added' => $this->creditsAdded,
            'total_consumption' => $this->totalConsumption,
            'amount_paid' => $this->amountPaid,
            'amount_pending' => $this->amountPending,
            'active_cards' => $this->activeCards,
            'revenue' => $this->revenue,
            'clients' => $this->clients,
        ];
    }
}
