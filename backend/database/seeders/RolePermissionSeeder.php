<?php

namespace Database\Seeders;

use App\UserRole;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $permissions = [
            'users.manage',
            'members.manage',
            'departments.manage',
            'positions.manage',
            'scan_points.manage',
            'scan_settings.manage',
            'badges.manage',
            'badge_templates.manage',
            'organization_settings.manage',
            'reports.view',
            'reports.export',
            'scans.perform',
            'activity_logs.view',
        ];

        foreach ($permissions as $permission) {
            Permission::findOrCreate($permission, 'web');
        }

        $superAdmin = Role::findOrCreate(UserRole::SUPER_ADMIN->value, 'web');
        $admin = Role::findOrCreate(UserRole::ADMIN->value, 'web');
        $accountant = Role::findOrCreate(UserRole::ACCOUNTANT->value, 'web');

        $superAdmin->syncPermissions(Permission::all());
        $admin->syncPermissions([
            'members.manage',
            'departments.manage',
            'positions.manage',
            'scan_points.manage',
            'scan_settings.manage',
            'badges.manage',
            'badge_templates.manage',
            'reports.view',
            'reports.export',
            'scans.perform',
            'activity_logs.view',
        ]);
        $accountant->syncPermissions([
            'reports.view',
        ]);

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
