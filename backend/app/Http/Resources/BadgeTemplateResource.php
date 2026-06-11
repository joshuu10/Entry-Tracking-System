<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BadgeTemplateResource extends JsonResource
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
            'template_name' => $this->template_name,
            'orientation' => $this->orientation?->value,
            'logo_position' => $this->logo_position,
            'qr_position' => $this->qr_position,
            'photo_position' => $this->photo_position,
            'background_color' => $this->background_color,
            'header_color' => $this->header_color,
            'text_color' => $this->text_color,
            'font_style' => $this->font_style,
            'font_size' => $this->font_size,
            'show_expiry_date' => $this->show_expiry_date,
            'show_signature_line' => $this->show_signature_line,
            'layout_options' => $this->layout_options,
            'status' => $this->status?->value,
            'creator' => new UserResource($this->whenLoaded('creator')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
