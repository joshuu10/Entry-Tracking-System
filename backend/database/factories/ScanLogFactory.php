<?php

namespace Database\Factories;

use App\Models\Badge;
use App\Models\Member;
use App\Models\ScanLog;
use App\Models\ScanPoint;
use App\ScanStatus;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ScanLog>
 */
class ScanLogFactory extends Factory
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
            'badge_id' => Badge::factory(),
            'scan_point_id' => ScanPoint::factory(),
            'member_code_snapshot' => 'MEM-'.fake()->numerify('####'),
            'member_name_snapshot' => fake()->name(),
            'department_name_snapshot' => fake()->word(),
            'position_name_snapshot' => fake()->word(),
            'badge_number_snapshot' => 'BDG-'.fake()->numerify('####'),
            'scan_point_name_snapshot' => 'Gate '.fake()->numberBetween(1, 5),
            'qr_code_value' => fake()->uuid(),
            'scan_datetime' => now(),
            'scan_date' => now()->toDateString(),
            'scan_time' => now()->format('H:i:s'),
            'scan_status' => ScanStatus::ACCEPTED,
            'reason' => 'Scan successful.',
            'scanned_by' => null,
            'payload' => ['allowed' => true],
        ];
    }
}
