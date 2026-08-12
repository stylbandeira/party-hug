<?php

namespace App\Http\Resources;

use App\Enums\ConsumptionCardStatus;
use App\Models\ConsumptionCard;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin ConsumptionCard */
class ConsumptionCardResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $status = $this->getAttribute('status');
        $createdAt = $this->getAttribute('created_at');
        $updatedAt = $this->getAttribute('updated_at');

        return [
            'id' => $this->getKey(),
            'event_id' => $this->event_id,
            'user_id' => $this->user_id,
            'code' => $this->code,
            'qr_code' => $this->qr_code,
            'status' => $status instanceof ConsumptionCardStatus ? $status->value : null,
            'credit_balance' => $this->credit_balance,
            'amount_consumed' => $this->amount_consumed,
            'amount_due' => $this->amount_due,
            'financial_summary' => [
                'available_balance' => $this->credit_balance,
                'amount_consumed' => $this->amount_consumed,
                'amount_due' => $this->amount_due,
            ],
            'user' => [
                'id' => $this->user->getKey(),
                'name' => $this->user->name,
                'cpf' => $this->user->cpf,
                'rg' => $this->user->rg,
            ],
            'created_at' => $createdAt instanceof CarbonInterface ? $createdAt->toISOString() : null,
            'updated_at' => $updatedAt instanceof CarbonInterface ? $updatedAt->toISOString() : null,
        ];
    }
}
