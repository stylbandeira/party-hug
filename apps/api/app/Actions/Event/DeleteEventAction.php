<?php

namespace App\Actions\Event;

use App\Models\Event;
use App\Models\EventSellerAssignment;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

final class DeleteEventAction
{
    public function execute(Event $event): void
    {
        $images = array_filter([$event->image_path, $event->cover_image_path]);

        DB::transaction(function () use ($event): void {
            // The original seller-assignment FK is restrictive, so remove the
            // event-scoped assignments before deleting the event itself.
            EventSellerAssignment::query()->where('event_id', $event->getKey())->delete();
            $event->delete();
        });

        if ($images !== []) {
            Storage::disk('public')->delete($images);
        }
    }
}
