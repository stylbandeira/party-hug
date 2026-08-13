<?php

namespace App\Http\Resources;

use App\DTOs\Event\CardReportData;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin CardReportData */
final class CardReportResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'card' => ['id' => $this->cardId, 'code' => $this->cardCode],
            'client' => [
                'id' => $this->clientId,
                'name' => $this->clientName,
                'cpf' => $this->clientCpf,
            ],
            'credit_received' => $this->creditReceived,
            'consumed' => $this->consumed,
            'amount_paid' => $this->amountPaid,
            'balance' => $this->balance,
        ];
    }
}
