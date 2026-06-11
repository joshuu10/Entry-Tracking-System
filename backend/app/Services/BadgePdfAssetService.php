<?php

namespace App\Services;

use App\Models\BadgeTemplate;
use App\Models\OrganizationSetting;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class BadgePdfAssetService
{
    public function __construct(protected QrCodeService $qrCodeService) {}

    public function resolveLogoDataUri(?BadgeTemplate $template): ?string
    {
        $layout = $template?->layout_options ?? [];
        $logoUrl = is_array($layout) ? ($layout['logo_url'] ?? null) : null;

        if ($logoUrl) {
            $fromUrl = $this->dataUriFromUrlOrPath($logoUrl);
            if ($fromUrl) {
                return $fromUrl;
            }
        }

        $org = OrganizationSetting::query()->first();
        if ($org?->logo_path) {
            return $this->dataUriFromDiskPath($org->logo_path);
        }

        return null;
    }

    public function resolveQrDataUri(string $value, int $size = 120): string
    {
        // Use SVG (no Imagick/GD required). PNG format needs imagick on Windows by default.
        $svg = $this->qrCodeService->generateSvg($value, $size);

        return 'data:image/svg+xml;base64,'.base64_encode($svg);
    }

    protected function dataUriFromUrlOrPath(string $logoUrl): ?string
    {
        if (Str::startsWith($logoUrl, 'data:')) {
            return $logoUrl;
        }

        if (Str::contains($logoUrl, '/storage/')) {
            $relative = Str::after($logoUrl, '/storage/');
            $relative = ltrim($relative, '/');

            return $this->dataUriFromDiskPath($relative);
        }

        if (! Str::startsWith($logoUrl, ['http://', 'https://'])) {
            return $this->dataUriFromDiskPath($logoUrl);
        }

        $path = parse_url($logoUrl, PHP_URL_PATH);
        if (is_string($path) && Str::contains($path, '/storage/')) {
            $relative = ltrim(Str::after($path, '/storage/'), '/');

            return $this->dataUriFromDiskPath($relative);
        }

        return null;
    }

    protected function dataUriFromDiskPath(string $relativePath): ?string
    {
        if (! Storage::disk('public')->exists($relativePath)) {
            $publicPath = public_path('storage/'.$relativePath);
            if (! is_file($publicPath)) {
                return null;
            }
            $contents = file_get_contents($publicPath);
            $mime = mime_content_type($publicPath) ?: 'image/png';
        } else {
            $contents = Storage::disk('public')->get($relativePath);
            $mime = Storage::disk('public')->mimeType($relativePath) ?: 'image/png';
        }

        return 'data:'.$mime.';base64,'.base64_encode($contents);
    }
}
