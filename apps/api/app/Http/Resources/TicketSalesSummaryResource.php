<?php

namespace App\Http\Resources;

use App\DTOs\Event\TicketSalesSummaryData;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin TicketSalesSummaryData */
final class TicketSalesSummaryResource extends JsonResource
{
    /** @return array<string, int|string> */
    public function toArray(Request $request): array
    {
        return [
            'ticket_type_id' => $this->ticketTypeId,
            'ticket_type' => $this->ticketType,
            'ticket_batch_id' => $this->ticketBatchId,
            'ticket_batch' => $this->ticketBatch,
            'quantity' => $this->quantity,
            'revenue' => $this->revenue,
            'credit_granted' => $this->creditGranted,
        ];
    }
}
