<!doctype html>
<html>
<head>
    <meta charset="utf-8">
    <title>Badges</title>
</head>
<body style="font-family: Arial, sans-serif; margin: 0; padding: 16px;">
@foreach($cards as $card)
    @include('pdf.partials.badge-card', [
        'template' => $card['template'],
        'member' => $card['member'],
        'badgeNumber' => $card['badgeNumber'],
        'logoDataUri' => $card['logoDataUri'] ?? null,
        'qrDataUri' => $card['qrDataUri'] ?? null,
    ])
@endforeach
</body>
</html>
