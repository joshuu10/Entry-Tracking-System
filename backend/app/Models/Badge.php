<?php

namespace App\Models;

use App\BadgeStatus;
use Database\Factories\BadgeFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Badge extends Model
{
    /** @use HasFactory<BadgeFactory> */
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'member_id',
        'badge_number',
        'qr_code_value',
        'qr_code_path',
        'template_id',
        'status',
        'printed_at',
        'issued_at',
    ];

    protected function casts(): array
    {
        return [
            'printed_at' => 'datetime',
            'issued_at' => 'datetime',
            'status' => BadgeStatus::class,
        ];
    }

    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class);
    }

    public function template(): BelongsTo
    {
        return $this->belongsTo(BadgeTemplate::class, 'template_id');
    }

    public function scanLogs(): HasMany
    {
        return $this->hasMany(ScanLog::class);
    }
}
