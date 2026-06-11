<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ScanLogResource extends JsonResource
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
            'badge_id' => $this->badge_id,
            'scan_point_id' => $this->scan_point_id,
            'member_code_snapshot' => $this->member_code_snapshot,
            'member_name_snapshot' => $this->member_name_snapshot,
            'department_name_snapshot' => $this->department_name_snapshot,
            'position_name_snapshot' => $this->position_name_snapshot,
            'badge_number_snapshot' => $this->badge_number_snapshot,
            'scan_point_name_snapshot' => $this->scan_point_name_snapshot,
            'qr_code_value' => $this->qr_code_value,
            'scan_datetime' => $this->scan_datetime,
            'scan_date' => $this->scan_date,
            'scan_time' => $this->scan_time,
            'scan_status' => $this->scan_status?->value,
            'reason' => $this->reason,
            'member' => new MemberResource($this->whenLoaded('member')),
            'badge' => new BadgeResource($this->whenLoaded('badge')),
            'scan_point' => new ScanPointResource($this->whenLoaded('scanPoint')),
            'scanned_by' => new UserResource($this->whenLoaded('scanner')),
            'payload' => $this->payload,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
