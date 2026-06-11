<!doctype html>
<html>
<head>
    <meta charset="utf-8">
    <title>Badge {{ $badgeNumber }}</title>
</head>
<body style="font-family: Arial, sans-serif; margin: 0; padding: 16px;">
@include('pdf.partials.badge-card', [
    'template' => $template,
    'member' => $member,
    'badgeNumber' => $badgeNumber,
    'logoDataUri' => $logoDataUri ?? null,
    'qrDataUri' => $qrDataUri ?? null,
])
</body>
</html>
