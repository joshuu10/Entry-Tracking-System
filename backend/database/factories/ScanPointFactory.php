<?php

namespace Database\Factories;

use App\Models\ScanPoint;
use App\RecordStatus;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ScanPoint>
 */
class ScanPointFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => 'Gate '.fake()->unique()->numberBetween(1, 99),
            'description' => fake()->optional()->sentence(),
            'status' => RecordStatus::ACTIVE,
        ];
    }
}
