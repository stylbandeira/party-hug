<?php

namespace App\Http\Resources;

use App\Enums\EventPaymentMode;
use App\Enums\EventStatus;
use App\Models\Event;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

/** @mixin Event */
class EventResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var Event $event */
        $event = $this->resource;
        $startsAt = $event->getAttribute('starts_at');
        $endsAt = $event->getAttribute('ends_at');
        $paymentMode = $event->getAttribute('payment_mode');
        $status = $event->getAttribute('status');
        $createdAt = $event->getAttribute('created_at');
        $updatedAt = $event->getAttribute('updated_at');

        return [
            'id' => $event->getKey(),
            'name' => $event->name,
            'image_url' => $event->image_path ? Storage::disk('public')->url($event->image_path) : null,
            'starts_at' => $startsAt instanceof CarbonInterface ? $startsAt->toISOString() : null,
            'ends_at' => $endsAt instanceof CarbonInterface ? $endsAt->toISOString() : null,
            'payment_mode' => $paymentMode instanceof EventPaymentMode ? $paymentMode->value : null,
            'status' => $status instanceof EventStatus ? $status->value : null,
            'created_by' => $event->created_by,
            'created_at' => $createdAt instanceof CarbonInterface ? $createdAt->toISOString() : null,
            'updated_at' => $updatedAt instanceof CarbonInterface ? $updatedAt->toISOString() : null,
        ];
    }
}
