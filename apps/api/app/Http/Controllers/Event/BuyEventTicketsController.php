<?php

namespace App\Http\Controllers\Event;

use App\Enums\EventStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Event\BuyEventTicketsRequest;
use App\Http\Resources\EventTicketResource;
use App\Models\ConsumptionCard;
use App\Models\Event;
use App\Models\EventTicket;
use App\Models\TicketBatch;
use App\Services\Documents\DocumentNormalizer;
use Carbon\CarbonInterface;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

final class BuyEventTicketsController extends Controller
{
    public function __invoke(BuyEventTicketsRequest $request, Event $event): AnonymousResourceCollection
    {
        $status = $event->getAttribute('status');
        $endsAt = $event->getAttribute('ends_at');
        if (! $status instanceof EventStatus || $status !== EventStatus::Active) {
            throw ValidationException::withMessages(['event' => 'Este evento não está disponível para compra.']);
        }
        if (! $endsAt instanceof CarbonInterface || $endsAt->isPast()) {
            throw ValidationException::withMessages(['event' => 'Este evento não está disponível para compra.']);
        }
        $tickets = DB::transaction(function () use ($request, $event): array {
            $created = [];
            foreach ($request->validated('tickets') as $data) {
                $batch = TicketBatch::query()->with('ticketType')->findOrFail($data['ticket_batch_id']);
                if ((int) $batch->event_id !== (int) $event->getKey()) {
                    throw ValidationException::withMessages(['tickets' => 'O lote selecionado não pertence a este evento.']);
                }
                $document = $data['document_type'] === 'cpf'
                    ? DocumentNormalizer::normalize($data['document'])
                    : strtoupper(trim($data['document']));
                if ($document === null || $document === '') {
                    throw ValidationException::withMessages(['tickets' => 'Informe um documento válido para cada ingresso.']);
                }
                if ($data['document_type'] === 'cpf' && DB::table('users')->where('cpf', $document)->where('id', '!=', $request->user()->getKey())->exists()) {
                    throw ValidationException::withMessages(['tickets' => 'Este CPF já está vinculado a outra conta.']);
                }
                if (EventTicket::query()->where('event_id', $event->getKey())->where('document', $document)->exists()) {
                    throw ValidationException::withMessages(['tickets' => 'Este documento já possui um ingresso para esta balada.']);
                }
                $created[] = EventTicket::query()->create([
                    'event_id' => $event->getKey(), 'ticket_batch_id' => $batch->getKey(),
                    'user_id' => $request->user()->getKey(), 'document_type' => $data['document_type'],
                    'document' => $document, 'code' => (string) Str::ulid(),
                ]);
                $card = ConsumptionCard::query()->create([
                    'event_id' => $event->getKey(),
                    'user_id' => $request->user()->getKey(),
                    'code' => 'CARD-'.Str::upper(Str::random(10)),
                    'qr_code' => (string) Str::ulid(),
                    'credit_balance' => $batch->consumption_credit,
                ]);
                $created[array_key_last($created)]->update(['consumption_card_id' => $card->getKey()]);
            }

            return $created;
        });

        return EventTicketResource::collection(collect($tickets)->map(fn (EventTicket $ticket) => $ticket->load(['event', 'batch.ticketType'])));
    }
}
