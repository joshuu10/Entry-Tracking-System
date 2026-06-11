<?php

namespace App;

enum ScanLimitType: string
{
    case GLOBAL = 'global';
    case DEPARTMENT = 'department';
    case POSITION = 'position';
    case MEMBER = 'member';
}
