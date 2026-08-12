<?php

namespace App\Actions\ConsumptionCard;

use App\Models\ConsumptionCard;

final class ShowConsumptionCardAction
{
    public function execute(ConsumptionCard $card): ConsumptionCard
    {
        return $card->load(['user', 'event', 'movements']);
    }
}
