<?php

namespace App\Http\Requests\Event;

use App\DTOs\Event\UpdateEventData;
use App\Enums\EventPaymentMode;
use App\Models\Event;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateEventRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'date' => ['required', 'date_format:Y-m-d'],
            'end_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:date'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => [
                'required',
                'date_format:H:i',
                Rule::when($this->input('end_date') === $this->input('date'), 'after:start_time'),
            ],
            'payment_mode' => ['required', Rule::enum(EventPaymentMode::class)],
            'status' => ['prohibited'],
            'created_by' => ['prohibited'],
        ];
    }

    protected function prepareForValidation(): void
    {
        if ($this->isMethod('PATCH')) {
            $this->mergeExistingEventValues();
        }

        $this->merge([
            'end_date' => $this->input('end_date', $this->input('date')),
        ]);
    }

    public function toDto(): UpdateEventData
    {
        $date = $this->string('date')->toString();
        $endDate = $this->string('end_date')->toString();

        return new UpdateEventData(
            name: $this->string('name')->toString(),
            startsAt: $this->dateTime($date, $this->string('start_time')->toString()),
            endsAt: $this->dateTime($endDate, $this->string('end_time')->toString()),
            paymentMode: EventPaymentMode::from($this->string('payment_mode')->toString()),
        );
    }

    private function mergeExistingEventValues(): void
    {
        $event = $this->route('event');

        if (! $event instanceof Event) {
            return;
        }

        $startsAt = $event->getAttribute('starts_at');
        $endsAt = $event->getAttribute('ends_at');
        $paymentMode = $event->getAttribute('payment_mode');

        if (! $startsAt instanceof CarbonImmutable
            || ! $endsAt instanceof CarbonImmutable
            || ! $paymentMode instanceof EventPaymentMode) {
            throw new \LogicException('The event attributes could not be prepared for update.');
        }

        $this->merge([
            'name' => $this->input('name', $event->name),
            'date' => $this->input('date', $startsAt->format('Y-m-d')),
            'end_date' => $this->input('end_date', $endsAt->format('Y-m-d')),
            'start_time' => $this->input('start_time', $startsAt->format('H:i')),
            'end_time' => $this->input('end_time', $endsAt->format('H:i')),
            'payment_mode' => $this->input('payment_mode', $paymentMode->value),
        ]);
    }

    private function dateTime(string $date, string $time): CarbonImmutable
    {
        return CarbonImmutable::createFromFormat(
            '!Y-m-d H:i',
            "{$date} {$time}",
            config('app.timezone'),
        );
    }
}
