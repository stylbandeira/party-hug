<?php

namespace App\Http\Controllers\Event;

use App\Actions\Event\DeleteEventAction;
use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\Response;

final class DeleteEventController extends Controller
{
    public function __invoke(Event $event, DeleteEventAction $action): Response
    {
        $action->execute($event);

        return response()->noContent();
    }
}
