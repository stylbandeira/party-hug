<?php

namespace App\Http\Resources;

use Brick\Math\BigDecimal;
use Illuminate\Http\Request;

final class EventHistoryResource extends EventResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            ...parent::toArray($request),
            'participants_count' => (int) ($this->getAttribute('participants_count') ?? 0),
            'revenue_amount' => (string) BigDecimal::of((string) ($this->getAttribute('revenue_amount') ?? 0))->toScale(2),
            'consumption_amount' => (string) BigDecimal::of((string) ($this->getAttribute('consumption_amount') ?? 0))->toScale(2),
        ];
    }
}
