<?php

namespace App\Actions\TicketBatch;

use App\DTOs\TicketBatch\SaveTicketBatchData;
use App\Models\Event;
use App\Models\TicketBatch;
use App\Models\TicketType;
use Illuminate\Support\Facades\DB;

final class CreateTicketBatchAction
{
    public function execute(Event $event, TicketType $ticketType, SaveTicketBatchData $data): TicketBatch
    {
        return DB::transaction(fn (): TicketBatch => $ticketType->batches()->create([
            'event_id' => $event->getKey(),
            ...$this->attributes($data),
        ]));
    }

    /** @return array<string, mixed> */
    private function attributes(SaveTicketBatchData $data): array
    {
        return [
            'name' => trim($data->name),
            'ticket_price' => $data->ticketPrice,
            'ticket_price_with_credit' => $data->ticketPriceWithCredit,
            'consumption_credit' => $data->consumptionCredit,
            'quantity' => $data->quantity,
            'starts_at' => $data->startsAt,
            'ends_at' => $data->endsAt,
        ];
    }
}
