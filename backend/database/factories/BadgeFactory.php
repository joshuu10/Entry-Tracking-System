<?php

namespace Database\Factories;

use App\BadgeStatus;
use App\Models\Badge;
use App\Models\Member;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Badge>
 */
class BadgeFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'member_id' => Member::factory(),
            'badge_number' => 'BDG-'.now()->format('Y').'-'.fake()->unique()->numerify('####'),
            'qr_code_value' => fake()->uuid(),
            'qr_code_path' => null,
            'template_id' => null,
            'status' => BadgeStatus::ACTIVE,
            'printed_at' => null,
            'issued_at' => now(),
        ];
    }
}
