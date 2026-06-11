<?php

namespace App\Http\Requests\ScanPoint;

use App\RecordStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreScanPointRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255', 'unique:scan_points,name'],
            'description' => ['nullable', 'string'],
            'status' => ['nullable', Rule::enum(RecordStatus::class)],
        ];
    }
}
