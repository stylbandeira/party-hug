<?php

namespace App\Http\Resources;

use App\Enums\ConsumptionCardStatus;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

final class ClientConsumptionCardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $status = $this->resource->status;

        return [
            'id' => $this->resource->getKey(), 'event_id' => $this->resource->event_id,
            'code' => $this->resource->code, 'qr_code' => $this->resource->qr_code,
            'status' => $status instanceof ConsumptionCardStatus ? $status->value : null,
            'credit_balance' => $this->resource->credit_balance,
            'amount_consumed' => $this->resource->amount_consumed, 'amount_due' => $this->resource->amount_due,
            'event' => ['id' => $this->resource->event->getKey(), 'name' => $this->resource->event->name],
            'user' => ['name' => $this->resource->user->name],
        ];
    }
}
