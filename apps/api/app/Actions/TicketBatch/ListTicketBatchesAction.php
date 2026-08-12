<?php

namespace App\Actions\TicketBatch;

use App\Models\TicketBatch;
use App\Models\TicketType;
use Illuminate\Database\Eloquent\Collection;

final class ListTicketBatchesAction
{
    /** @return Collection<int, TicketBatch> */
    public function execute(TicketType $ticketType): Collection
    {
        return $ticketType->batches()->orderBy('starts_at')->orderBy('id')->get();
    }
}
