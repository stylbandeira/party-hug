<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin array{service: string, status: string, timestamp: string} */
final class HealthResource extends JsonResource
{
    /** @return array{service: string, status: string, timestamp: string} */
    public function toArray(Request $request): array
    {
        return [
            'service' => $this->resource['service'],
            'status' => $this->resource['status'],
            'timestamp' => $this->resource['timestamp'],
        ];
    }
}
