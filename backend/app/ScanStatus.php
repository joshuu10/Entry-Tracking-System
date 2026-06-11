<?php

namespace App;

enum ScanStatus: string
{
    case ACCEPTED = 'accepted';
    case REJECTED = 'rejected';
    case EXCEEDED_DAILY_SCAN_LIMIT = 'exceeded_daily_scan_limit';
    case INVALID_BADGE = 'invalid_badge';
    case INACTIVE_MEMBER = 'inactive_member';
    case DUPLICATE_SCAN = 'duplicate_scan';
}
