<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\Member;
use App\Models\OrganizationSetting;
use App\Models\Position;
use App\Models\ScanPoint;
use App\Models\User;
use App\RecordStatus;
use App\UserRole;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(RolePermissionSeeder::class);
        $this->call(SuperAdminSeeder::class);

        $admin = User::updateOrCreate(['email' => 'admin@entry.local'], [
            'name' => 'Admin User',
            'phone' => '+10000000002',
            'password' => Hash::make('Password123!'),
            'role' => UserRole::ADMIN,
            'status' => RecordStatus::ACTIVE,
        ]);
        $admin->syncRoles([UserRole::ADMIN->value]);

        $accountant = User::updateOrCreate(['email' => 'accountant@entry.local'], [
            'name' => 'Accountant User',
            'phone' => '+10000000003',
            'password' => Hash::make('Password123!'),
            'role' => UserRole::ACCOUNTANT,
            'status' => RecordStatus::ACTIVE,
        ]);
        $accountant->syncRoles([UserRole::ACCOUNTANT->value]);

        $departments = Department::factory()->count(3)->create();
        $positions = Position::factory()->count(3)->create();
        ScanPoint::factory()->count(3)->create();

        Member::factory()->count(20)->create([
            'department_id' => fn () => $departments->random()->id,
            'position_id' => fn () => $positions->random()->id,
        ]);

        OrganizationSetting::query()->firstOrCreate([], [
            'organization_name' => 'Entry Tracking Demo Org',
            'email' => 'info@entry.local',
            'phone' => '+10000000010',
            'address' => '123 Demo Street',
            'website' => 'https://entry.local',
        ]);
    }
}
