<?php

namespace App\Services;

use App\BadgeStatus;
use App\Models\Badge;
use App\Models\ScanLog;
use App\Models\ScanPoint;
use App\Models\User;
use App\RecordStatus;
use App\ScanStatus;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class ScanValidationService
{
    protected int $duplicateCooldownSeconds = 10;

    public function __construct(
        protected ScanLimitService $scanLimitService,
        protected ActivityLogService $activityLogService,
    ) {}

    public function validate(string $qrCodeValue, int $scanPointId): array
    {
        $scanPoint = ScanPoint::query()->find($scanPointId);

        if (! $scanPoint || $scanPoint->status !== RecordStatus::ACTIVE) {
            return [
                'allowed' => false,
                'status' => ScanStatus::REJECTED,
                'reason' => 'Scan point inactive.',
                'scan_point' => $scanPoint,
                'badge' => null,
                'member' => null,
            ];
        }

        $badge = Badge::query()
            ->with(['member.department', 'member.position', 'template'])
            ->where('qr_code_value', $qrCodeValue)
            ->orWhere('badge_number', $qrCodeValue)
            ->orWhereHas('member', fn ($query) => $query->where('member_code', $qrCodeValue))
            ->latest('id')
            ->first();

        if (! $badge || $badge->status !== BadgeStatus::ACTIVE) {
            return [
                'allowed' => false,
                'status' => ScanStatus::INVALID_BADGE,
                'reason' => 'Invalid badge.',
                'scan_point' => $scanPoint,
                'badge' => $badge,
                'member' => $badge?->member,
            ];
        }

        $member = $badge->member;

        if (! $member || $member->status !== RecordStatus::ACTIVE) {
            return [
                'allowed' => false,
                'status' => ScanStatus::INACTIVE_MEMBER,
                'reason' => 'Member is inactive.',
                'scan_point' => $scanPoint,
                'badge' => $badge,
                'member' => $member,
            ];
        }

        $duplicate = ScanLog::query()
            ->where('badge_id', $badge->id)
            ->where('scan_point_id', $scanPoint->id)
            ->where('created_at', '>=', now()->subSeconds($this->duplicateCooldownSeconds))
            ->latest('id')
            ->first();

        if ($duplicate) {
            return [
                'allowed' => false,
                'status' => ScanStatus::DUPLICATE_SCAN,
                'reason' => 'Duplicate scan detected.',
                'scan_point' => $scanPoint,
                'badge' => $badge,
                'member' => $member,
            ];
        }

        $limit = $this->scanLimitService->resolveLimit($member);
        $acceptedCount = $this->scanLimitService->acceptedScansToday($member, now());

        if ($limit && $acceptedCount >= $limit->daily_scan_limit) {
            return [
                'allowed' => false,
                'status' => ScanStatus::EXCEEDED_DAILY_SCAN_LIMIT,
                'reason' => 'Daily scan limit exceeded.',
                'scan_point' => $scanPoint,
                'badge' => $badge,
                'member' => $member,
                'limit' => $limit,
            ];
        }

        return [
            'allowed' => true,
            'status' => ScanStatus::ACCEPTED,
            'reason' => 'Scan successful. Member entry recorded.',
            'scan_point' => $scanPoint,
            'badge' => $badge,
            'member' => $member,
            'limit' => $limit,
        ];
    }

    public function record(string $qrCodeValue, int $scanPointId, ?User $scanner = null): ScanLog
    {
        $result = $this->validate($qrCodeValue, $scanPointId);
        $member = $result['member'];
        $badge = $result['badge'];
        $scanPoint = $result['scan_point'];
        $timestamp = Carbon::now();

        $scanLog = DB::transaction(function () use ($result, $member, $badge, $scanPoint, $scanner, $timestamp, $qrCodeValue) {
            return ScanLog::create([
                'member_id' => $member?->id,
                'badge_id' => $badge?->id,
                'scan_point_id' => $scanPoint?->id,
                'member_code_snapshot' => $member?->member_code,
                'member_name_snapshot' => $member?->full_name,
                'department_name_snapshot' => $member?->department?->name,
                'position_name_snapshot' => $member?->position?->name,
                'badge_number_snapshot' => $badge?->badge_number,
                'scan_point_name_snapshot' => $scanPoint?->name,
                'qr_code_value' => $qrCodeValue,
                'scan_datetime' => $timestamp,
                'scan_date' => $timestamp->toDateString(),
                'scan_time' => $timestamp->format('H:i:s'),
                'scan_status' => $result['status'],
                'reason' => $result['reason'],
                'scanned_by' => $scanner?->id,
                'payload' => [
                    'allowed' => $result['allowed'],
                    'limit_type' => $result['limit']?->limit_type?->value,
                    'daily_scan_limit' => $result['limit']?->daily_scan_limit,
                ],
            ]);
        });

        $this->activityLogService->log(
            $result['allowed'] ? 'scan.accepted' : 'scan.rejected',
            $result['reason'],
            $scanner,
            subject: $scanLog,
            meta: [
                'member_id' => $member?->id,
                'badge_id' => $badge?->id,
                'scan_point_id' => $scanPoint?->id,
                'status' => $result['status']->value,
            ],
        );

        return $scanLog->load(['member.department', 'member.position', 'badge', 'scanPoint', 'scanner']);
    }
}
