<?php

namespace App\Http\Requests\ScanPoint;

use App\RecordStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateScanPointRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $scanPointId = $this->route('scan_point')?->id ?? $this->route('id');

        return [
            'name' => ['required', 'string', 'max:255', Rule::unique('scan_points', 'name')->ignore($scanPointId)],
            'description' => ['nullable', 'string'],
            'status' => ['required', Rule::enum(RecordStatus::class)],
        ];
    }
}
