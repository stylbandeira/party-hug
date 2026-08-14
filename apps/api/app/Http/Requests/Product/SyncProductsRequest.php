<?php

namespace App\Http\Requests\Product;

use Illuminate\Foundation\Http\FormRequest;

final class SyncProductsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'url' => ['required', 'url:http,https', 'max:2048'],
            'token' => ['nullable', 'string', 'max:4096'],
            'source' => ['required', 'alpha_dash', 'max:60', 'not_in:manual,csv'],
        ];
    }
}
