<?php

namespace Database\Factories;

use App\Models\Department;
use App\Models\Member;
use App\Models\Position;
use App\RecordStatus;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Member>
 */
class MemberFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'member_code' => 'MEM-'.now()->format('Y').'-'.fake()->unique()->numerify('####'),
            'full_name' => fake()->name(),
            'phone' => fake()->phoneNumber(),
            'email' => fake()->optional()->safeEmail(),
            'department_id' => Department::factory(),
            'position_id' => Position::factory(),
            'photo_path' => null,
            'badge_number' => null,
            'status' => RecordStatus::ACTIVE,
        ];
    }
}
