<?php

namespace App\Actions\ConsumptionTransaction;

use App\DTOs\ConsumptionTransaction\ListConsumptionTransactionsData;
use App\Models\ConsumptionCard;
use App\Models\ConsumptionTransaction;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

final class ListConsumptionTransactionsAction
{
    /** @return LengthAwarePaginator<int, ConsumptionTransaction> */
    public function execute(ConsumptionCard $card, ListConsumptionTransactionsData $data): LengthAwarePaginator
    {
        return $card->transactions()
            ->with(['items.eventProduct.product'])
            ->paginate(perPage: $data->perPage, page: $data->page);
    }
}
