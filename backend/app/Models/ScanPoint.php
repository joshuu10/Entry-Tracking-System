<?php

namespace App\Models;

use App\RecordStatus;
use Database\Factories\ScanPointFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class ScanPoint extends Model
{
    /** @use HasFactory<ScanPointFactory> */
    use HasFactory, SoftDeletes;

    protected $fillable = ['name', 'description', 'status'];

    protected function casts(): array
    {
        return [
            'status' => RecordStatus::class,
        ];
    }

    public function scanLogs(): HasMany
    {
        return $this->hasMany(ScanLog::class);
    }
}
