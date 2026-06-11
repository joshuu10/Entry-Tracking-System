<?php

namespace App\Http\Requests\Badge;

use Illuminate\Foundation\Http\FormRequest;

class BulkPrintBadgesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'badge_ids' => ['required', 'array', 'min:1'],
            'badge_ids.*' => ['integer', 'exists:badges,id'],
        ];
    }
}
