<?php

namespace Database\Factories;

use App\Models\ScanSetting;
use App\Models\User;
use App\ScanLimitType;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ScanSetting>
 */
class ScanSettingFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'limit_type' => ScanLimitType::GLOBAL,
            'department_id' => null,
            'position_id' => null,
            'member_id' => null,
            'daily_scan_limit' => fake()->numberBetween(1, 5),
            'created_by' => User::factory(),
        ];
    }
}
