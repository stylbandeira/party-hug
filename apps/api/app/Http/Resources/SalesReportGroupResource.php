<?php

namespace App\Http\Resources;

use App\DTOs\Report\SalesReportGroupData;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin SalesReportGroupData */
final class SalesReportGroupResource extends JsonResource
{
    /** @return array<string, int|string> */
    public function toArray(Request $request): array
    {
        return ['id' => $this->id, 'label' => $this->label, 'quantity' => $this->quantity, 'amount' => $this->amount];
    }
}
