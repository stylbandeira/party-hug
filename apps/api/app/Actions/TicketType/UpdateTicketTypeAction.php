<?php

namespace App\Actions\TicketType;

use App\DTOs\TicketType\SaveTicketTypeData;
use App\Models\TicketType;
use Illuminate\Support\Facades\DB;

final class UpdateTicketTypeAction
{
    public function execute(TicketType $ticketType, SaveTicketTypeData $data): TicketType
    {
        return DB::transaction(function () use ($ticketType, $data): TicketType {
            $ticketType->update(['name' => trim($data->name)]);

            return $ticketType->refresh();
        });
    }
}
