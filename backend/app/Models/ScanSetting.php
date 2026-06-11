<?php

namespace App\Models;

use App\ScanLimitType;
use Database\Factories\ScanSettingFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ScanSetting extends Model
{
    /** @use HasFactory<ScanSettingFactory> */
    use HasFactory;

    protected $fillable = [
        'limit_type',
        'department_id',
        'position_id',
        'member_id',
        'daily_scan_limit',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'limit_type' => ScanLimitType::class,
        ];
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function position(): BelongsTo
    {
        return $this->belongsTo(Position::class);
    }

    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
