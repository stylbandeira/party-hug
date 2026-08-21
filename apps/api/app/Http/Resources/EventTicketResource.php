<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

final class EventTicketResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->resource->getKey(),
            'event_id' => $this->resource->event_id,
            'ticket_batch_id' => $this->resource->ticket_batch_id,
            'ticket_type' => $this->resource->batch?->ticketType?->name,
            'batch' => $this->resource->batch?->name,
            'document_type' => $this->resource->document_type,
            'document' => $this->resource->document,
            'code' => $this->resource->code,
            'status' => $this->resource->status,
            'event' => ['id' => $this->resource->event->getKey(), 'name' => $this->resource->event->name],
        ];
    }
}
