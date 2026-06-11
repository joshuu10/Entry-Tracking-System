<?php

namespace App\Models;

use App\ScanStatus;
use Database\Factories\ScanLogFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ScanLog extends Model
{
    /** @use HasFactory<ScanLogFactory> */
    use HasFactory;

    protected $fillable = [
        'member_id',
        'badge_id',
        'scan_point_id',
        'member_code_snapshot',
        'member_name_snapshot',
        'department_name_snapshot',
        'position_name_snapshot',
        'badge_number_snapshot',
        'scan_point_name_snapshot',
        'qr_code_value',
        'scan_datetime',
        'scan_date',
        'scan_time',
        'scan_status',
        'reason',
        'scanned_by',
        'payload',
    ];

    protected function casts(): array
    {
        return [
            'scan_datetime' => 'datetime',
            'scan_date' => 'date',
            'scan_status' => ScanStatus::class,
            'payload' => 'array',
        ];
    }

    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class);
    }

    public function badge(): BelongsTo
    {
        return $this->belongsTo(Badge::class);
    }

    public function scanPoint(): BelongsTo
    {
        return $this->belongsTo(ScanPoint::class);
    }

    public function scanner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'scanned_by');
    }
}
