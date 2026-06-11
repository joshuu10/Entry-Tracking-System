<?php

namespace App\Http\Requests\BadgeTemplate;

use Illuminate\Foundation\Http\FormRequest;

class PreviewBadgeTemplateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'member_id' => ['nullable', 'exists:members,id'],
        ];
    }
}
