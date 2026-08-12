<?php

namespace App\Actions\ConsumptionCard;

use App\DTOs\ConsumptionCard\ListConsumptionCardsData;
use App\Models\ConsumptionCard;
use App\Models\Event;
use App\Services\Documents\DocumentNormalizer;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

final class ListConsumptionCardsAction
{
    /** @return LengthAwarePaginator<int, ConsumptionCard> */
    public function execute(Event $event, ListConsumptionCardsData $data): LengthAwarePaginator
    {
        return $event->consumptionCards()
            ->with('user')
            ->when($data->search, function ($query, string $search): void {
                $term = mb_strtolower($search);
                $document = DocumentNormalizer::normalize($search);
                $query->where(function ($searchQuery) use ($term, $document): void {
                    $searchQuery
                        ->whereRaw('LOWER(code) LIKE ?', ["%{$term}%"])
                        ->orWhereRaw('LOWER(qr_code) LIKE ?', ["%{$term}%"])
                        ->orWhereHas('user', function ($userQuery) use ($term, $document): void {
                            $userQuery->whereRaw('LOWER(name) LIKE ?', ["%{$term}%"]);
                            if ($document !== null) {
                                $userQuery->orWhere('cpf', 'like', "%{$document}%")
                                    ->orWhere('rg', 'like', "%{$document}%");
                            }
                        });
                });
            })
            ->when($data->name, fn ($query, $name) => $query->whereHas(
                'user', fn ($userQuery) => $userQuery->whereRaw('LOWER(name) LIKE ?', ['%'.mb_strtolower($name).'%'])
            ))
            ->when($data->cpf, fn ($query, $cpf) => $query->whereHas(
                'user', fn ($userQuery) => $userQuery->where('cpf', 'like', "%{$cpf}%")
            ))
            ->when($data->rg, fn ($query, $rg) => $query->whereHas(
                'user', fn ($userQuery) => $userQuery->where('rg', 'like', "%{$rg}%")
            ))
            ->when($data->code, fn ($query, $code) => $query->whereRaw('LOWER(code) LIKE ?', ['%'.mb_strtolower($code).'%']))
            ->when($data->qrCode, fn ($query, $qrCode) => $query->where('qr_code', $qrCode))
            ->orderByDesc('id')
            ->paginate(perPage: $data->perPage, page: $data->page);
    }
}
