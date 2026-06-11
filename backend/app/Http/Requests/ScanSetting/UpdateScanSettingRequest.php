<?php

namespace App\Http\Requests\ScanSetting;

use App\ScanLimitType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateScanSettingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'limit_type' => ['required', Rule::enum(ScanLimitType::class)],
            'department_id' => ['nullable', 'exists:departments,id', 'required_if:limit_type,'.ScanLimitType::DEPARTMENT->value],
            'position_id' => ['nullable', 'exists:positions,id', 'required_if:limit_type,'.ScanLimitType::POSITION->value],
            'member_id' => ['nullable', 'exists:members,id', 'required_if:limit_type,'.ScanLimitType::MEMBER->value],
            'daily_scan_limit' => ['required', 'integer', 'min:1', 'max:1000'],
        ];
    }
}
