<?php

namespace App;

enum BadgeStatus: string
{
    case ACTIVE = 'active';
    case INACTIVE = 'inactive';
    case LOST = 'lost';
    case DAMAGED = 'damaged';
    case REPRINTED = 'reprinted';
}
