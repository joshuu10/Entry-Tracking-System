<?php

namespace Tests\Feature;

use App\Models\Badge;
use App\Models\Department;
use App\Models\Member;
use App\Models\Position;
use App\Models\ScanPoint;
use App\Models\ScanSetting;
use App\Models\User;
use App\RecordStatus;
use App\ScanLimitType;
use App\UserRole;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class EntryTrackingApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_returns_token(): void
    {
        User::factory()->create([
            'email' => 'admin@test.local',
            'password' => Hash::make('Password123!'),
            'role' => UserRole::ADMIN,
        ]);

        $response = $this->postJson('/api/auth/login', [
            'email' => 'admin@test.local',
            'password' => 'Password123!',
        ]);

        $response->assertOk()->assertJsonStructure(['token', 'user']);
    }

    public function test_accountant_cannot_create_member(): void
    {
        $accountant = User::factory()->create(['role' => UserRole::ACCOUNTANT]);
        $department = Department::factory()->create();
        $position = Position::factory()->create();

        $this->actingAs($accountant)->postJson('/api/members', [
            'full_name' => 'John Restricted',
            'phone' => '123456789',
            'department_id' => $department->id,
            'position_id' => $position->id,
            'status' => RecordStatus::ACTIVE->value,
        ])->assertForbidden();
    }

    public function test_admin_can_create_member(): void
    {
        $admin = User::factory()->create(['role' => UserRole::ADMIN]);
        $department = Department::factory()->create();
        $position = Position::factory()->create();

        $this->actingAs($admin)->postJson('/api/members', [
            'full_name' => 'Jane Create',
            'phone' => '123456789',
            'department_id' => $department->id,
            'position_id' => $position->id,
            'status' => RecordStatus::ACTIVE->value,
        ])->assertCreated()->assertJsonPath('data.full_name', 'Jane Create');
    }

    public function test_badge_generation_works(): void
    {
        $admin = User::factory()->create(['role' => UserRole::ADMIN]);
        $member = Member::factory()->create();

        $this->actingAs($admin)->postJson("/api/members/{$member->id}/badges/generate")
            ->assertCreated()
            ->assertJsonPath('data.member_id', $member->id);
    }

    public function test_scan_validation_and_limit_enforcement(): void
    {
        $admin = User::factory()->create(['role' => UserRole::ADMIN]);
        $member = Member::factory()->create();
        $scanPoint = ScanPoint::factory()->create();
        $badge = Badge::factory()->create([
            'member_id' => $member->id,
            'qr_code_value' => 'QR-123',
            'badge_number' => 'BDG-2026-9999',
        ]);

        ScanSetting::factory()->create([
            'limit_type' => ScanLimitType::MEMBER,
            'member_id' => $member->id,
            'created_by' => $admin->id,
            'daily_scan_limit' => 1,
        ]);

        $this->actingAs($admin)->postJson('/api/scans/validate', [
            'qr_code_value' => $badge->qr_code_value,
            'scan_point_id' => $scanPoint->id,
        ])->assertOk()->assertJsonPath('allowed', true);

        $this->actingAs($admin)->postJson('/api/scans/record', [
            'qr_code_value' => $badge->qr_code_value,
            'scan_point_id' => $scanPoint->id,
        ])->assertCreated();

        sleep(1);
        $this->actingAs($admin)->postJson('/api/scans/validate', [
            'qr_code_value' => $badge->qr_code_value,
            'scan_point_id' => $scanPoint->id,
        ])->assertOk()->assertJsonPath('allowed', false);
    }

    public function test_accountant_can_view_reports_but_cannot_export(): void
    {
        $accountant = User::factory()->create(['role' => UserRole::ACCOUNTANT]);
        $this->actingAs($accountant)->getJson('/api/reports/dashboard')->assertOk();
        $this->actingAs($accountant)->get('/api/reports/scans/export/pdf')->assertForbidden();
    }

    public function test_report_filtering_endpoint_accepts_filters(): void
    {
        $admin = User::factory()->create(['role' => UserRole::ADMIN]);
        $this->actingAs($admin)->getJson('/api/reports/scans?search=abc&per_page=5')->assertOk();
    }
}
