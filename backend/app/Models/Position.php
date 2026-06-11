<?php

namespace App\Models;

use App\RecordStatus;
use Database\Factories\PositionFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Position extends Model
{
    /** @use HasFactory<PositionFactory> */
    use HasFactory, SoftDeletes;

    protected $fillable = ['name', 'description', 'status'];

    protected function casts(): array
    {
        return [
            'status' => RecordStatus::class,
        ];
    }

    public function members(): HasMany
    {
        return $this->hasMany(Member::class);
    }

    public function scanSettings(): HasMany
    {
        return $this->hasMany(ScanSetting::class);
    }
}
