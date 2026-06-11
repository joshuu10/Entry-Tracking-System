<?php

namespace App\Http\Requests\BadgeTemplate;

use App\BadgeOrientation;
use App\RecordStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBadgeTemplateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'template_name' => ['required', 'string', 'max:255', 'unique:badge_templates,template_name'],
            'orientation' => ['required', Rule::enum(BadgeOrientation::class)],
            'logo_position' => ['required', 'string', 'max:50'],
            'qr_position' => ['required', 'string', 'max:50'],
            'photo_position' => ['required', 'string', 'max:50'],
            'background_color' => ['required', 'string', 'max:20'],
            'header_color' => ['required', 'string', 'max:20'],
            'text_color' => ['required', 'string', 'max:20'],
            'font_style' => ['required', 'string', 'max:100'],
            'font_size' => ['required', 'integer', 'min:8', 'max:48'],
            'show_expiry_date' => ['boolean'],
            'show_signature_line' => ['boolean'],
            'layout_options' => ['nullable', 'array'],
            'status' => ['nullable', Rule::enum(RecordStatus::class)],
        ];
    }
}
