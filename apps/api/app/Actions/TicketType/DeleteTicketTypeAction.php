<?php

namespace App\Actions\TicketType;

use App\Models\TicketType;
use Illuminate\Support\Facades\DB;

final class DeleteTicketTypeAction
{
    public function execute(TicketType $ticketType): void
    {
        DB::transaction(fn () => $ticketType->delete());
    }
}
