<?php

namespace App\Services;

use App\Models\Member;
use App\Models\ScanLog;
use App\Models\ScanPoint;
use App\Models\ScanSetting;
use App\RecordStatus;
use App\ScanStatus;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
class ReportService
{
    public function __construct(protected ScanLimitService $scanLimitService) {}

    public function dashboard(): array
    {
        $today = now()->toDateString();
        $todayScans = ScanLog::query()->whereDate('scan_date', $today);
        $chartFilters = [
            'start_date' => now()->subDays(6)->toDateString(),
            'end_date' => $today,
        ];

        $byStatus = (clone $todayScans)
            ->selectRaw('scan_status, COUNT(*) as total')
            ->groupBy('scan_status')
            ->pluck('total', 'scan_status');

        return [
            'total_registered_members' => Member::count(),
            'active_members' => Member::where('status', RecordStatus::ACTIVE->value)->count(),
            'total_scans_today' => (clone $todayScans)->count(),
            'accepted_scans_today' => (int) ($byStatus[ScanStatus::ACCEPTED->value] ?? 0),
            'rejected_scans_today' => (clone $todayScans)
                ->where('scan_status', '!=', ScanStatus::ACCEPTED->value)
                ->count(),
            'scan_points_count' => ScanPoint::count(),
            'members_exceeded_limit_today' => $this->membersExceededLimitToday(),
            'last_scans' => ScanLog::query()
                ->with(['member', 'scanPoint'])
                ->latest('scan_datetime')
                ->limit(5)
                ->get()
                ->map(fn (ScanLog $log) => [
                    'id' => $log->id,
                    'member_name' => $log->member_name_snapshot,
                    'member_code' => $log->member_code_snapshot,
                    'department_name' => $log->department_name_snapshot,
                    'position_name' => $log->position_name_snapshot,
                    'scan_point_name' => $log->scan_point_name_snapshot,
                    'scan_status' => $log->scan_status?->value,
                    'scan_datetime' => $log->scan_datetime,
                    'reason' => $log->reason,
                ]),
            'charts' => $this->charts($chartFilters),
        ];
    }

    protected function membersExceededLimitToday(): int
    {
        $today = now();
        $exceeded = 0;

        Member::query()
            ->where('status', RecordStatus::ACTIVE->value)
            ->select(['id', 'department_id', 'position_id'])
            ->chunkById(100, function ($members) use ($today, &$exceeded) {
                foreach ($members as $member) {
                    $setting = $this->scanLimitService->resolveLimit($member);
                    if (! $setting) {
                        continue;
                    }

                    $accepted = $this->scanLimitService->acceptedScansToday($member, $today);
                    if ($accepted > $setting->daily_scan_limit) {
                        $exceeded++;
                    }
                }
            });

        return $exceeded;
    }

    public function scanLogs(array $filters): LengthAwarePaginator
    {
        return $this->applyScanFilters(ScanLog::query()
            ->with(['member.department', 'member.position', 'badge', 'scanPoint', 'scanner']), $filters)
            ->latest('scan_datetime')
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->withQueryString();
    }

    public function members(array $filters): LengthAwarePaginator
    {
        return Member::query()
            ->with(['department', 'position', 'badges'])
            ->when($filters['department_id'] ?? null, fn (Builder $query, $value) => $query->where('department_id', $value))
            ->when($filters['position_id'] ?? null, fn (Builder $query, $value) => $query->where('position_id', $value))
            ->when($filters['member_id'] ?? null, fn (Builder $query, $value) => $query->where('id', $value))
            ->when($filters['status'] ?? null, fn (Builder $query, $value) => $query->where('status', $value))
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $query->where(function (Builder $nested) use ($search) {
                    $nested
                        ->where('full_name', 'like', "%{$search}%")
                        ->orWhere('member_code', 'like', "%{$search}%")
                        ->orWhere('badge_number', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                });
            })
            ->latest('id')
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->withQueryString();
    }

    public function charts(array $filters): array
    {
        $filtersWithDates = $filters;
        if (empty($filters['specific_date']) && empty($filters['start_date']) && empty($filters['end_date'])) {
            $filtersWithDates['start_date'] = now()->subDays(6)->toDateString();
            $filtersWithDates['end_date'] = now()->toDateString();
        }

        $scanQuery = $this->applyScanFilters(ScanLog::query(), $filtersWithDates);

        return [
            'by_status' => (clone $scanQuery)
                ->selectRaw('scan_status, COUNT(*) as total')
                ->groupBy('scan_status')
                ->get(),
            'by_department' => (clone $scanQuery)
                ->selectRaw('department_name_snapshot, COUNT(*) as total')
                ->whereNotNull('department_name_snapshot')
                ->groupBy('department_name_snapshot')
                ->get(),
            'by_position' => (clone $scanQuery)
                ->selectRaw('position_name_snapshot, COUNT(*) as total')
                ->whereNotNull('position_name_snapshot')
                ->groupBy('position_name_snapshot')
                ->get(),
            'by_scan_point' => (clone $scanQuery)
                ->selectRaw('scan_point_name_snapshot, COUNT(*) as total')
                ->whereNotNull('scan_point_name_snapshot')
                ->groupBy('scan_point_name_snapshot')
                ->get(),
            'trend' => (clone $scanQuery)
                ->selectRaw('scan_date, COUNT(*) as total')
                ->groupBy('scan_date')
                ->orderBy('scan_date')
                ->get(),
        ];
    }

    protected function applyScanFilters(Builder $query, array $filters): Builder
    {
        return $query
            ->when($filters['specific_date'] ?? null, fn (Builder $builder, $value) => $builder->whereDate('scan_date', $value))
            ->when($filters['start_date'] ?? null, fn (Builder $builder, $value) => $builder->whereDate('scan_date', '>=', $value))
            ->when($filters['end_date'] ?? null, fn (Builder $builder, $value) => $builder->whereDate('scan_date', '<=', $value))
            ->when($filters['department_id'] ?? null, fn (Builder $builder, $value) => $builder->whereIn('member_id', Member::where('department_id', $value)->pluck('id')))
            ->when($filters['position_id'] ?? null, fn (Builder $builder, $value) => $builder->whereIn('member_id', Member::where('position_id', $value)->pluck('id')))
            ->when($filters['member_id'] ?? null, fn (Builder $builder, $value) => $builder->where('member_id', $value))
            ->when($filters['scan_point_id'] ?? null, fn (Builder $builder, $value) => $builder->where('scan_point_id', $value))
            ->when($filters['scan_status'] ?? null, fn (Builder $builder, $value) => $builder->where('scan_status', $value))
            ->when(($filters['time_from'] ?? null) && ($filters['time_to'] ?? null), function (Builder $builder) use ($filters) {
                $builder->whereBetween('scan_time', [$filters['time_from'], $filters['time_to']]);
            })
            ->when($filters['search'] ?? null, function (Builder $builder, string $search) {
                $builder->where(function (Builder $nested) use ($search) {
                    $nested
                        ->where('member_name_snapshot', 'like', "%{$search}%")
                        ->orWhere('member_code_snapshot', 'like', "%{$search}%")
                        ->orWhere('badge_number_snapshot', 'like', "%{$search}%")
                        ->orWhere('scan_point_name_snapshot', 'like', "%{$search}%");
                });
            });
    }
}
