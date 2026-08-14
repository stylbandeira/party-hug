<?php

namespace App\Http\Requests\Seller;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

final class TeamListRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User;
    }

    public function rules(): array
    {
        return ['search' => ['nullable', 'string', 'max:255']];
    }

    public function search(): ?string
    {
        $value = trim($this->string('search')->toString());

        return $value === '' ? null : $value;
    }

    public function actor(): User
    {
        return $this->user();
    }
}
