<?php

namespace App\Services;

use App\Models\Member;
use App\Models\ScanLog;
use App\Models\ScanSetting;
use App\ScanLimitType;
use App\ScanStatus;
use Carbon\CarbonInterface;

class ScanLimitService
{
    public function resolveLimit(Member $member): ?ScanSetting
    {
        return ScanSetting::query()
            ->where(function ($query) use ($member) {
                $query
                    ->where(fn ($memberQuery) => $memberQuery
                        ->where('limit_type', ScanLimitType::MEMBER->value)
                        ->where('member_id', $member->id))
                    ->orWhere(fn ($positionQuery) => $positionQuery
                        ->where('limit_type', ScanLimitType::POSITION->value)
                        ->where('position_id', $member->position_id))
                    ->orWhere(fn ($departmentQuery) => $departmentQuery
                        ->where('limit_type', ScanLimitType::DEPARTMENT->value)
                        ->where('department_id', $member->department_id))
                    ->orWhere('limit_type', ScanLimitType::GLOBAL->value);
            })
            ->get()
            ->sortBy(fn (ScanSetting $setting) => match ($setting->limit_type) {
                ScanLimitType::MEMBER => 1,
                ScanLimitType::POSITION => 2,
                ScanLimitType::DEPARTMENT => 3,
                ScanLimitType::GLOBAL => 4,
            })
            ->first();
    }

    public function acceptedScansToday(Member $member, CarbonInterface $day): int
    {
        return ScanLog::query()
            ->where('member_id', $member->id)
            ->whereDate('scan_date', $day->toDateString())
            ->where('scan_status', ScanStatus::ACCEPTED->value)
            ->count();
    }
}
