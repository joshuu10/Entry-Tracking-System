<?php

namespace App\Services;

use App\Models\Member;

class MemberCodeService
{
    public function generate(): string
    {
        $year = now()->format('Y');
        $count = Member::withTrashed()
            ->where('member_code', 'like', "MEM-{$year}-%")
            ->count() + 1;

        return sprintf('MEM-%s-%04d', $year, $count);
    }
}
