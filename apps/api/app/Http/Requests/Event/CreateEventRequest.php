<?php

namespace App\Http\Requests\Event;

use App\DTOs\Event\CreateEventData;
use App\Enums\EventPaymentMode;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\File;

class CreateEventRequest extends FormRequest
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
            'image' => ['nullable', File::types(['png', 'jpg', 'jpeg', 'svg'])->max(10 * 1024)],
            'cover_image' => ['nullable', File::types(['png', 'jpg', 'jpeg', 'svg'])->max(10 * 1024)],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'end_date' => $this->input('end_date', $this->input('date')),
        ]);
    }

    public function toDto(): CreateEventData
    {
        $userId = $this->user()?->getAuthIdentifier();

        if (! is_int($userId)) {
            throw new \LogicException('An authenticated user is required to create an event.');
        }

        $date = $this->string('date')->toString();
        $endDate = $this->string('end_date')->toString();

        return new CreateEventData(
            name: $this->string('name')->toString(),
            startsAt: $this->dateTime($date, $this->string('start_time')->toString()),
            endsAt: $this->dateTime($endDate, $this->string('end_time')->toString()),
            paymentMode: EventPaymentMode::from($this->string('payment_mode')->toString()),
            createdBy: $userId,
            image: $this->file('image'),
            coverImage: $this->file('cover_image'),
        );
    }

    /** @return list<array<string, mixed>> */
    public function ticketTypes(): array
    {
        $decoded = json_decode($this->string('ticket_types')->toString(), true);

        return is_array($decoded) ? array_values(array_filter($decoded, 'is_array')) : [];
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
