<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;
use SimpleSoftwareIO\QrCode\Facades\QrCode;

class QrCodeService
{
    public function generateSvg(string $value, int $size = 300): string
    {
        return QrCode::format('svg')
            ->size($size)
            ->margin(1)
            ->generate($value);
    }

    public function storeSvg(string $value, string $path, int $size = 300): string
    {
        Storage::disk('public')->put($path, $this->generateSvg($value, $size));

        return $path;
    }
}
