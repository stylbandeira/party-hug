<?php

namespace App\Actions\TicketBatch;

use App\DTOs\TicketBatch\SaveTicketBatchData;
use App\Models\TicketBatch;
use Illuminate\Support\Facades\DB;

final class UpdateTicketBatchAction
{
    public function execute(TicketBatch $batch, SaveTicketBatchData $data): TicketBatch
    {
        return DB::transaction(function () use ($batch, $data): TicketBatch {
            $batch->update([
                'name' => trim($data->name),
                'ticket_price' => $data->ticketPrice,
                'ticket_price_with_credit' => $data->ticketPriceWithCredit,
                'consumption_credit' => $data->consumptionCredit,
                'quantity' => $data->quantity,
                'starts_at' => $data->startsAt,
                'ends_at' => $data->endsAt,
            ]);

            return $batch->refresh();
        });
    }
}
