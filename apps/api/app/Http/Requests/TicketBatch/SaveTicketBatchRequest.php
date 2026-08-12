<?php

namespace App\Http\Requests\TicketBatch;

use App\DTOs\TicketBatch\SaveTicketBatchData;
use App\Models\Event;
use App\Models\TicketBatch;
use App\Models\TicketType;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveTicketBatchRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $event = $this->route('event');
        $ticketType = $this->route('ticketType');
        $batch = $this->route('batch');

        return [
            'name' => [
                'required', 'string', 'max:255',
                Rule::unique('ticket_batches', 'name')
                    ->where('event_id', $event instanceof Event ? $event->getKey() : null)
                    ->where('ticket_type_id', $ticketType instanceof TicketType ? $ticketType->getKey() : null)
                    ->ignore($batch instanceof TicketBatch ? $batch->getKey() : null),
            ],
            'ticket_price' => ['required', 'numeric', 'decimal:0,2', 'min:0', 'max:9999999999.99'],
            'ticket_price_with_credit' => ['required', 'numeric', 'decimal:0,2', 'min:0', 'max:9999999999.99'],
            'consumption_credit' => ['required', 'numeric', 'decimal:0,2', 'min:0', 'max:9999999999.99'],
            'quantity' => ['required', 'integer', 'min:1'],
            'starts_at' => ['required', 'date_format:Y-m-d H:i:s'],
            'ends_at' => ['required', 'date_format:Y-m-d H:i:s', 'after:starts_at'],
        ];
    }

    protected function prepareForValidation(): void
    {
        if ($this->isMethod('PATCH')) {
            $this->mergeExistingBatchValues();
        }

        $name = $this->input('name');
        if (is_string($name)) {
            $this->merge(['name' => trim($name)]);
        }
    }

    public function toDto(): SaveTicketBatchData
    {
        return new SaveTicketBatchData(
            name: $this->string('name')->toString(),
            ticketPrice: $this->string('ticket_price')->toString(),
            ticketPriceWithCredit: $this->string('ticket_price_with_credit')->toString(),
            consumptionCredit: $this->string('consumption_credit')->toString(),
            quantity: $this->integer('quantity'),
            startsAt: $this->dateTime($this->string('starts_at')->toString()),
            endsAt: $this->dateTime($this->string('ends_at')->toString()),
        );
    }

    private function mergeExistingBatchValues(): void
    {
        $batch = $this->route('batch');
        if (! $batch instanceof TicketBatch) {
            return;
        }

        $startsAt = $batch->getAttribute('starts_at');
        $endsAt = $batch->getAttribute('ends_at');
        if (! $startsAt instanceof CarbonImmutable || ! $endsAt instanceof CarbonImmutable) {
            throw new \LogicException('The ticket batch dates could not be prepared for update.');
        }

        $this->merge([
            'name' => $this->input('name', $batch->name),
            'ticket_price' => $this->input('ticket_price', $batch->ticket_price),
            'ticket_price_with_credit' => $this->input('ticket_price_with_credit', $batch->ticket_price_with_credit),
            'consumption_credit' => $this->input('consumption_credit', $batch->consumption_credit),
            'quantity' => $this->input('quantity', $batch->quantity),
            'starts_at' => $this->input('starts_at', $startsAt->format('Y-m-d H:i:s')),
            'ends_at' => $this->input('ends_at', $endsAt->format('Y-m-d H:i:s')),
        ]);
    }

    private function dateTime(string $value): CarbonImmutable
    {
        return CarbonImmutable::createFromFormat('!Y-m-d H:i:s', $value, config('app.timezone'));
    }
}
