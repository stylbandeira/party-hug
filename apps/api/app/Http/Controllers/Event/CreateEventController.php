<?php

namespace App\Http\Controllers\Event;

use App\Actions\Event\CreateEventAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Event\CreateEventRequest;
use App\Http\Resources\EventResource;
use App\Models\TicketBatch;
use App\Models\TicketType;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

final class CreateEventController extends Controller
{
    public function __invoke(CreateEventRequest $request, CreateEventAction $action): JsonResponse
    {
        $event = $action->execute($request->toDto());

        $ticketTypes = json_decode((string) $request->input('ticket_types', '[]'), true);
        foreach (is_array($ticketTypes) ? $ticketTypes : [] as $ticketTypeData) {
            $ticketType = TicketType::query()->create(['event_id' => $event->getKey(), 'name' => trim((string) ($ticketTypeData['name'] ?? ''))]);
            foreach (is_array($ticketTypeData['batches'] ?? null) ? $ticketTypeData['batches'] : [] as $batch) {
                TicketBatch::query()->create([
                    'event_id' => $event->getKey(), 'ticket_type_id' => $ticketType->getKey(),
                    'name' => trim((string) ($batch['name'] ?? '')), 'ticket_price' => $batch['ticketPrice'] ?? 0,
                    'ticket_price_with_credit' => $batch['ticketPriceWithCredit'] ?? 0, 'consumption_credit' => $batch['consumptionCredit'] ?? 0,
                    'quantity' => (int) ($batch['quantity'] ?? 1),
                    'starts_at' => CarbonImmutable::parse(($batch['startsAtDate'] ?? CarbonImmutable::parse((string) $event->starts_at)->format('Y-m-d')).' '.($batch['startsAtTime'] ?? '00:00')),
                    'ends_at' => CarbonImmutable::parse(($batch['endsAtDate'] ?? CarbonImmutable::parse((string) $event->ends_at)->format('Y-m-d')).' '.($batch['endsAtTime'] ?? '23:59')),
                ]);
            }
        }

        return (new EventResource($event))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }
}
