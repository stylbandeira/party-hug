<?php

namespace App\Http\Requests\Seller;

use Illuminate\Foundation\Http\FormRequest;

final class FindSellerCardRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'code' => ['required', 'string', 'max:255'],
            'event_id' => ['required', 'integer'],
        ];
    }

    /** @return array{code: string, event_id: int} */
    public function payload(): array
    {
        return [
            'code' => $this->string('code')->toString(),
            'event_id' => $this->integer('event_id'),
        ];
    }
}
