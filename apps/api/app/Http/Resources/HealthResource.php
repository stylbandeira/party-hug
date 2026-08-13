<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

final class HealthResource extends JsonResource
{
    /** @return array{service: string, status: string, timestamp: string} */
    public function toArray(Request $request): array
    {
        /** @var  array{service: string, status: string, timestamp: string}  $health */
        $health = $this->resource;

        return [
            'service' => $health['service'],
            'status' => $health['status'],
            'timestamp' => $health['timestamp'],
        ];
    }
}
