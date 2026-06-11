<?php

namespace Database\Factories;

use App\BadgeOrientation;
use App\Models\BadgeTemplate;
use App\Models\User;
use App\RecordStatus;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<BadgeTemplate>
 */
class BadgeTemplateFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'template_name' => 'Template '.fake()->unique()->word(),
            'orientation' => BadgeOrientation::HORIZONTAL,
            'logo_position' => 'top-left',
            'qr_position' => 'bottom-right',
            'photo_position' => 'left',
            'background_color' => '#FFFFFF',
            'header_color' => '#1565C0',
            'text_color' => '#0F172A',
            'font_style' => 'Inter',
            'font_size' => 14,
            'show_expiry_date' => false,
            'show_signature_line' => false,
            'layout_options' => null,
            'status' => RecordStatus::ACTIVE,
            'created_by' => User::factory(),
        ];
    }
}
