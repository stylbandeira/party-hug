<?php

namespace App\Http\Controllers\ConsumptionCard;

use App\Http\Controllers\Controller;
use App\Http\Resources\ClientConsumptionCardResource;
use App\Models\ConsumptionCard;
use App\Models\EventTicket;
use App\Models\TicketBatch;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class ListMyConsumptionCardsController extends Controller
{
    public function __invoke(Request $request): AnonymousResourceCollection
    {
        EventTicket::query()->with('batch')
            ->where('user_id', $request->user()->getKey())
            ->whereNull('consumption_card_id')
            ->get()
            ->each(function (EventTicket $ticket): void {
                $batch = $ticket->batch;
                if (! $batch instanceof TicketBatch) {
                    return;
                }
                DB::transaction(function () use ($ticket, $batch): void {
                    $card = ConsumptionCard::query()->create([
                        'event_id' => $ticket->event_id,
                        'user_id' => $ticket->user_id,
                        'code' => 'CARD-'.Str::upper(Str::random(10)),
                        'qr_code' => (string) Str::ulid(),
                        'credit_balance' => $batch->consumption_credit,
                    ]);
                    $ticket->update(['consumption_card_id' => $card->getKey()]);
                });
            });

        return ClientConsumptionCardResource::collection(
            ConsumptionCard::query()
                ->with(['event', 'user'])
                ->where('user_id', $request->user()->getKey())
                ->latest()
                ->get(),
        );
    }
}
