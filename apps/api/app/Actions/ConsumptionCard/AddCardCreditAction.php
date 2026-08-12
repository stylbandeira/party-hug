<?php

namespace App\Actions\ConsumptionCard;

use App\DTOs\ConsumptionCard\AddCardCreditData;
use App\Enums\CardTransactionType;
use App\Enums\ConsumptionCardStatus;
use App\Exceptions\CardFinancialLimitExceeded;
use App\Models\ConsumptionCard;
use App\Models\User;
use App\Services\CardFinancialCalculator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class AddCardCreditAction
{
    public function __construct(private readonly CardFinancialCalculator $calculator) {}

    public function execute(ConsumptionCard $card, AddCardCreditData $data, User $operator): ConsumptionCard
    {
        return DB::transaction(function () use ($card, $data, $operator): ConsumptionCard {
            /** @var ConsumptionCard $lockedCard */
            $lockedCard = ConsumptionCard::query()->lockForUpdate()->findOrFail($card->getKey());

            if ($lockedCard->getAttribute('status') !== ConsumptionCardStatus::Active) {
                throw ValidationException::withMessages([
                    'card' => ['Créditos só podem ser adicionados a cartões ativos.'],
                ]);
            }

            try {
                $financialState = $this->calculator->afterCredit($lockedCard, $data->amount);
            } catch (CardFinancialLimitExceeded) {
                throw ValidationException::withMessages([
                    'amount' => ['O crédito excede o saldo máximo permitido para o cartão.'],
                ]);
            }

            $lockedCard->setAttribute('credit_balance', $financialState->availableBalance);
            $lockedCard->setAttribute('amount_consumed', $financialState->amountConsumed);
            $lockedCard->setAttribute('amount_due', $financialState->amountDue);
            $lockedCard->save();

            $lockedCard->ledgerTransactions()->create([
                'type' => CardTransactionType::Credit,
                'amount' => $data->amount,
                'description' => $data->description ?? 'Adição de crédito',
                'occurred_at' => now(),
                'created_by' => $operator->getKey(),
            ]);

            return $lockedCard->load(['event.creator', 'user', 'movements.creator']);
        });
    }
}
