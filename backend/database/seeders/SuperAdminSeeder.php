<?php

namespace Database\Seeders;

use App\Models\User;
use App\RecordStatus;
use App\UserRole;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class SuperAdminSeeder extends Seeder
{
    public function run(): void
    {
        Role::findOrCreate(UserRole::SUPER_ADMIN->value, 'web');

        $superAdmin = User::updateOrCreate(
            ['email' => 'superadmin@entry.local'],
            [
                'name' => 'Super Admin',
                'phone' => '+10000000001',
                'password' => Hash::make('Password123!'),
                'role' => UserRole::SUPER_ADMIN,
                'status' => RecordStatus::ACTIVE,
            ]
        );

        $superAdmin->syncRoles([UserRole::SUPER_ADMIN->value]);
    }
}
