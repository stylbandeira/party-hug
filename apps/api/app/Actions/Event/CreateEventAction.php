<?php

namespace App\Actions\Event;

use App\DTOs\Event\CreateEventData;
use App\Enums\EventStatus;
use App\Models\Event;
use App\Models\Product;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

final class CreateEventAction
{
    public function execute(CreateEventData $data): Event
    {
        $imagePath = $data->image?->store('events', 'public');
        $coverImagePath = $data->coverImage?->store('events', 'public');

        try {
            return DB::transaction(function () use ($data, $imagePath, $coverImagePath): Event {
                $event = Event::query()->create([
                    'name' => trim($data->name),
                    'image_path' => $imagePath ?: null,
                    'cover_image_path' => $coverImagePath ?: null,
                    'starts_at' => $data->startsAt,
                    'ends_at' => $data->endsAt,
                    'payment_mode' => $data->paymentMode,
                    'status' => EventStatus::Draft,
                    'created_by' => $data->createdBy,
                ]);

                // New events start with the company's complete product catalog.
                $event->products()->attach(
                    Product::query()->where('company_id', $data->createdBy)->pluck('id')
                );

                return $event;
            });
        } catch (\Throwable $exception) {
            if ($imagePath) {
                Storage::disk('public')->delete($imagePath);
            }
            if ($coverImagePath) {
                Storage::disk('public')->delete($coverImagePath);
            }

            throw $exception;
        }
    }
}
