<?php

namespace App\Http\Controllers\Event;

use App\Enums\EventStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\EventResource;
use App\Models\Event;
use Illuminate\Validation\ValidationException;

final class PublishEventController extends Controller
{
    public function __invoke(Event $event): EventResource
    {
        if (EventStatus::tryFrom((string) $event->getRawOriginal('status')) !== EventStatus::Draft) {
            throw ValidationException::withMessages(['event' => 'Somente eventos em rascunho podem ser publicados.']);
        }

        if (! $event->ticketTypes()->exists()) {
            throw ValidationException::withMessages(['event' => 'Crie ao menos um tipo de ingresso antes de publicar o evento.']);
        }
        if (! $event->ticketBatches()->exists()) {
            throw ValidationException::withMessages(['event' => 'Crie ao menos um lote de ingresso antes de publicar o evento.']);
        }

        $event->update(['status' => EventStatus::Active]);

        return new EventResource($event->refresh());
    }
}
