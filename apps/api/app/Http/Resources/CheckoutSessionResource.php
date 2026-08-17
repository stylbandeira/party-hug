<?php

namespace App\Http\Resources;

use App\Enums\CheckoutSessionStatus;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

final class CheckoutSessionResource extends JsonResource
{
    public function __construct(mixed $resource, private readonly ?string $qrToken = null)
    {
        parent::__construct($resource);
    }

    public function toArray(Request $request): array
    {
        $status = $this->resource->status;
        if ($status === CheckoutSessionStatus::Pending && $this->resource->expires_at->isPast()) {
            $status = CheckoutSessionStatus::Expired;
        }

        return [
            'id' => $this->resource->public_id,
            'order_id' => $this->resource->order->public_id,
            'status' => $status,
            'total' => $this->resource->order->total_amount,
            'expires_at' => $this->resource->expires_at,
            'failure_reason' => $this->resource->last_failure_reason,
            'qr_code_payload' => $this->when(
                $this->qrToken !== null,
                fn (): string => 'partyhug://checkout?token='.rawurlencode($this->qrToken ?? ''),
            ),
            'operation' => $this->when(
                $this->resource->relationLoaded('transaction') && $this->resource->transaction !== null,
                fn (): array => [
                    'id' => $this->resource->transaction->public_id ?? (string) $this->resource->transaction->getKey(),
                    'status' => $this->resource->transaction->final_status,
                ],
            ),
        ];
    }
}
