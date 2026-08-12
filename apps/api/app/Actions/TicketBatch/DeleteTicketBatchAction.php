<?php

namespace App\Actions\TicketBatch;

use App\Models\TicketBatch;
use Illuminate\Support\Facades\DB;

final class DeleteTicketBatchAction
{
    public function execute(TicketBatch $batch): void
    {
        DB::transaction(fn () => $batch->delete());
    }
}
