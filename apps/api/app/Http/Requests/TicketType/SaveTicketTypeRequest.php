<?php

namespace App\Http\Requests\TicketType;

use App\DTOs\TicketType\SaveTicketTypeData;
use App\Models\Event;
use App\Models\TicketType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveTicketTypeRequest extends FormRequest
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

        return [
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('ticket_types', 'name')
                    ->where('event_id', $event instanceof Event ? $event->getKey() : null)
                    ->ignore($ticketType instanceof TicketType ? $ticketType->getKey() : null),
            ],
        ];
    }

    protected function prepareForValidation(): void
    {
        $name = $this->input('name');
        if (is_string($name)) {
            $this->merge(['name' => trim($name)]);
        }
    }

    public function toDto(): SaveTicketTypeData
    {
        return new SaveTicketTypeData($this->string('name')->toString());
    }
}
