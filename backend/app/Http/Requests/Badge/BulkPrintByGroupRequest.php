<?php

namespace App\Http\Requests\Badge;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BulkPrintByGroupRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'template_id' => ['required', 'integer', 'exists:badge_templates,id'],
            'scope' => ['required', Rule::in(['department', 'position'])],
            'scope_id' => ['required', 'integer'],
        ];
    }
}
