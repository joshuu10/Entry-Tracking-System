<?php

namespace App\Http\Requests\OrganizationSetting;

use Illuminate\Foundation\Http\FormRequest;

class UpdateOrganizationSettingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->filled('org_name') && ! $this->filled('organization_name')) {
            $this->merge(['organization_name' => $this->input('org_name')]);
        }
        if ($this->filled('contact_email') && ! $this->filled('email')) {
            $this->merge(['email' => $this->input('contact_email')]);
        }
        if ($this->filled('contact_phone') && ! $this->filled('phone')) {
            $this->merge(['phone' => $this->input('contact_phone')]);
        }
        foreach (['email', 'website', 'address', 'phone', 'org_code'] as $field) {
            if ($this->has($field) && $this->input($field) === '') {
                $this->merge([$field => null]);
            }
        }
    }

    public function rules(): array
    {
        return [
            'organization_name' => ['required', 'string', 'max:255'],
            'org_code' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'website' => ['nullable', 'url', 'max:255'],
            'timezone' => ['nullable', 'string', 'max:64'],
        ];
    }
}
