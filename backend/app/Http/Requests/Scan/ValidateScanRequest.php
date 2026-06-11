<?php

namespace App\Http\Requests\Scan;

use Illuminate\Foundation\Http\FormRequest;

class ValidateScanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'qr_code_value' => ['required', 'string', 'max:255'],
            'scan_point_id' => ['required', 'integer', 'exists:scan_points,id'],
        ];
    }
}
