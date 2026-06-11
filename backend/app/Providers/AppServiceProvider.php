<?php

namespace App\Providers;

use App\Models\Badge;
use App\Models\BadgeTemplate;
use App\Models\Department;
use App\Models\Member;
use App\Models\OrganizationSetting;
use App\Models\Position;
use App\Models\ScanLog;
use App\Models\ScanPoint;
use App\Models\ScanSetting;
use App\Models\User;
use App\Policies\BadgePolicy;
use App\Policies\BadgeTemplatePolicy;
use App\Policies\DepartmentPolicy;
use App\Policies\MemberPolicy;
use App\Policies\OrganizationSettingPolicy;
use App\Policies\PositionPolicy;
use App\Policies\ScanLogPolicy;
use App\Policies\ScanPointPolicy;
use App\Policies\ScanSettingPolicy;
use App\Policies\UserPolicy;
use App\UserRole;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::policy(User::class, UserPolicy::class);
        Gate::policy(Member::class, MemberPolicy::class);
        Gate::policy(Department::class, DepartmentPolicy::class);
        Gate::policy(Position::class, PositionPolicy::class);
        Gate::policy(ScanPoint::class, ScanPointPolicy::class);
        Gate::policy(Badge::class, BadgePolicy::class);
        Gate::policy(BadgeTemplate::class, BadgeTemplatePolicy::class);
        Gate::policy(OrganizationSetting::class, OrganizationSettingPolicy::class);
        Gate::policy(ScanSetting::class, ScanSettingPolicy::class);
        Gate::policy(ScanLog::class, ScanLogPolicy::class);

        Gate::before(static function (User $user) {
            return $user->role === UserRole::SUPER_ADMIN ? true : null;
        });

        RateLimiter::for('login', static function (Request $request) {
            return [
                Limit::perMinute(5)->by($request->ip()),
                Limit::perMinute(20)->by((string) $request->input('email')),
            ];
        });

        RateLimiter::for('scans', static function (Request $request) {
            return Limit::perMinute(120)->by($request->ip());
        });
    }
}
