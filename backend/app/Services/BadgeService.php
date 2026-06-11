<?php

namespace App\Services;

use App\BadgeStatus;
use App\Models\Badge;
use App\Models\BadgeTemplate;
use App\Models\Member;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class BadgeService
{
    public function __construct(
        protected QrCodeService $qrCodeService,
        protected ActivityLogService $activityLogService,
    ) {}

    public function generateForMember(Member $member, ?BadgeTemplate $template, ?User $actor = null): Badge
    {
        return DB::transaction(function () use ($member, $template, $actor) {
            Badge::query()
                ->where('member_id', $member->id)
                ->where('status', BadgeStatus::ACTIVE->value)
                ->update(['status' => BadgeStatus::REPRINTED->value]);

            $badgeNumber = $this->generateBadgeNumber();
            $qrPath = sprintf('badges/qr/%s.svg', $badgeNumber);

            $badge = Badge::create([
                'member_id' => $member->id,
                'badge_number' => $badgeNumber,
                'qr_code_value' => $badgeNumber,
                'qr_code_path' => $this->qrCodeService->storeSvg($badgeNumber, $qrPath),
                'template_id' => $template?->id,
                'status' => BadgeStatus::ACTIVE,
                'issued_at' => now(),
            ]);

            $member->forceFill(['badge_number' => $badgeNumber])->save();

            $this->activityLogService->log(
                'badge.generated',
                "Generated badge {$badgeNumber} for {$member->full_name}.",
                $actor,
                subject: $badge,
                meta: [
                    'member_id' => $member->id,
                    'template_id' => $template?->id,
                ],
            );

            return $badge->load(['member.department', 'member.position', 'template']);
        });
    }

    public function markPrinted(Badge $badge, ?User $actor = null): Badge
    {
        $badge->forceFill(['printed_at' => now()])->save();

        $this->activityLogService->log(
            'badge.printed',
            "Printed badge {$badge->badge_number}.",
            $actor,
            subject: $badge,
            meta: ['member_id' => $badge->member_id],
        );

        return $badge->refresh();
    }

    public function badgesForBulkPrint(array $badgeIds): Collection
    {
        return Badge::query()
            ->with(['member.department', 'member.position', 'template'])
            ->whereIn('id', $badgeIds)
            ->get();
    }

    public function ensureBadgeForMember(Member $member, BadgeTemplate $template, ?User $actor = null): Badge
    {
        $existing = Badge::query()
            ->where('member_id', $member->id)
            ->where('template_id', $template->id)
            ->where('status', BadgeStatus::ACTIVE->value)
            ->latest('id')
            ->first();

        if ($existing) {
            return $existing->load(['member.department', 'member.position', 'template']);
        }

        return $this->generateForMember($member, $template, $actor);
    }

    protected function generateBadgeNumber(): string
    {
        $year = now()->format('Y');
        $count = Badge::withTrashed()
            ->where('badge_number', 'like', "BDG-{$year}-%")
            ->count() + 1;

        return sprintf('BDG-%s-%04d', $year, $count);
    }
}
