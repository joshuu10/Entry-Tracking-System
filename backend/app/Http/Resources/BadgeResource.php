<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BadgeResource extends JsonResource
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
            'member_id' => $this->member_id,
            'badge_number' => $this->badge_number,
            'qr_code_value' => $this->qr_code_value,
            'qr_code_path' => $this->qr_code_path,
            'qr_code_url' => $this->qr_code_path ? url('storage/'.$this->qr_code_path) : null,
            'template_id' => $this->template_id,
            'status' => $this->status?->value,
            'printed_at' => $this->printed_at,
            'issued_at' => $this->issued_at,
            'member' => new MemberResource($this->whenLoaded('member')),
            'template' => new BadgeTemplateResource($this->whenLoaded('template')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
