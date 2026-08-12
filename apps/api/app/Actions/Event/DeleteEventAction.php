<?php

namespace App\Actions\Event;

use App\Models\Event;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

final class DeleteEventAction
{
    public function execute(Event $event): void
    {
        $images = array_filter([$event->image_path, $event->cover_image_path]);

        DB::transaction(fn () => $event->delete());

        if ($images !== []) {
            Storage::disk('public')->delete($images);
        }
    }
}
