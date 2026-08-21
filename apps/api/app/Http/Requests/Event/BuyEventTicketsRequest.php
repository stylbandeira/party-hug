<?php

namespace App\Http\Requests\Event;

use Illuminate\Foundation\Http\FormRequest;

final class BuyEventTicketsRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'tickets' => ['required', 'array', 'min:1', 'max:20'],
            'tickets.*.ticket_batch_id' => ['required', 'integer', 'exists:ticket_batches,id'],
            'tickets.*.document_type' => ['required', 'in:cpf,passport'],
            'tickets.*.document' => ['required', 'string', 'max:30'],
        ];
    }
}
