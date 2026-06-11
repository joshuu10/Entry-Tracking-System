<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrganizationSettingResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'organization_name' => $this->organization_name,
            'org_name' => $this->organization_name,
            'org_code' => $this->org_code,
            'logo_path' => $this->logo_path,
            'logo_url' => $this->logo_path ? url('storage/'.$this->logo_path) : null,
            'address' => $this->address,
            'phone' => $this->phone,
            'email' => $this->email,
            'contact_email' => $this->email,
            'contact_phone' => $this->phone,
            'website' => $this->website,
            'timezone' => $this->timezone ?? 'Africa/Dar_es_Salaam',
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
