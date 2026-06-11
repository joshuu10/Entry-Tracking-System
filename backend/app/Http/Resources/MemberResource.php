<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MemberResource extends JsonResource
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
            'member_code' => $this->member_code,
            'full_name' => $this->full_name,
            'phone' => $this->phone,
            'email' => $this->email,
            'department_id' => $this->department_id,
            'position_id' => $this->position_id,
            'photo_path' => $this->photo_path,
            'photo_url' => $this->photo_path ? asset('storage/'.$this->photo_path) : null,
            'badge_number' => $this->badge_number,
            'status' => $this->status?->value,
            'department' => new DepartmentResource($this->whenLoaded('department')),
            'position' => new PositionResource($this->whenLoaded('position')),
            'badges' => BadgeResource::collection($this->whenLoaded('badges')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
