<?php

namespace App\Models;

use App\RecordStatus;
use App\UserRole;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;

#[Fillable(['name', 'email', 'phone', 'password', 'role', 'status'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, HasRoles, Notifiable, SoftDeletes;

    protected string $guard_name = 'web';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'last_login_at' => 'datetime',
            'password' => 'hashed',
            'role' => UserRole::class,
            'status' => RecordStatus::class,
        ];
    }

    public function createdBadgeTemplates(): HasMany
    {
        return $this->hasMany(BadgeTemplate::class, 'created_by');
    }

    public function createdScanSettings(): HasMany
    {
        return $this->hasMany(ScanSetting::class, 'created_by');
    }

    public function scanLogs(): HasMany
    {
        return $this->hasMany(ScanLog::class, 'scanned_by');
    }

    public function activityLogs(): HasMany
    {
        return $this->hasMany(ActivityLog::class);
    }

    public function hasAnyAppRole(UserRole ...$roles): bool
    {
        return in_array($this->role, $roles, true);
    }

    public function canManageSystem(): bool
    {
        return $this->hasAnyRole([UserRole::SUPER_ADMIN->value, UserRole::ADMIN->value])
            || $this->hasAnyAppRole(UserRole::SUPER_ADMIN, UserRole::ADMIN)
            || $this->can('users.manage');
    }
}
