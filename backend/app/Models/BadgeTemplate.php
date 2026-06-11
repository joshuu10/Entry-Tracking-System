<?php

namespace App\Models;

use App\BadgeOrientation;
use App\RecordStatus;
use Database\Factories\BadgeTemplateFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class BadgeTemplate extends Model
{
    /** @use HasFactory<BadgeTemplateFactory> */
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'template_name',
        'orientation',
        'logo_position',
        'qr_position',
        'photo_position',
        'background_color',
        'header_color',
        'text_color',
        'font_style',
        'font_size',
        'show_expiry_date',
        'show_signature_line',
        'layout_options',
        'status',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'orientation' => BadgeOrientation::class,
            'show_expiry_date' => 'boolean',
            'show_signature_line' => 'boolean',
            'layout_options' => 'array',
            'status' => RecordStatus::class,
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function badges(): HasMany
    {
        return $this->hasMany(Badge::class, 'template_id');
    }
}
