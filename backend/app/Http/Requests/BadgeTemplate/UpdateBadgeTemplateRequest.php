<?php

namespace App\Http\Requests\BadgeTemplate;

use App\BadgeOrientation;
use App\RecordStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateBadgeTemplateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $templateId = $this->route('badge_template')?->id ?? $this->route('id');

        return [
            'template_name' => ['required', 'string', 'max:255', Rule::unique('badge_templates', 'template_name')->ignore($templateId)],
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
            'status' => ['required', Rule::enum(RecordStatus::class)],
        ];
    }
}
