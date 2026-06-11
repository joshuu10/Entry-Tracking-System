<?php

namespace App;

enum UserRole: string
{
    case SUPER_ADMIN = 'super_admin';
    case ADMIN = 'admin';
    case ACCOUNTANT = 'accountant';

    public function label(): string
    {
        return match ($this) {
            self::SUPER_ADMIN => 'Super Admin',
            self::ADMIN => 'Admin / Manager',
            self::ACCOUNTANT => 'Accountant',
        };
    }
}
