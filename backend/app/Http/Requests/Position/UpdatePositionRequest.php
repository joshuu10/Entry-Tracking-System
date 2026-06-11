<?php

namespace App\Http\Requests\Position;

use App\RecordStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePositionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $positionId = $this->route('position')?->id ?? $this->route('id');

        return [
            'name' => ['required', 'string', 'max:255', Rule::unique('positions', 'name')->ignore($positionId)],
            'description' => ['nullable', 'string'],
            'status' => ['required', Rule::enum(RecordStatus::class)],
        ];
    }
}
