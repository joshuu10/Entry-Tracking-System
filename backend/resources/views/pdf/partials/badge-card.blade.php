@php
    $layout = $template->layout_options ?? [];
    $footerText = $layout['footer_text'] ?? 'Authorized entry only';
    $showDepartment = $layout['show_department'] ?? true;
    $showPosition = $layout['show_position'] ?? true;
    $showQr = $layout['show_qr'] ?? true;
@endphp
<div style="width: 340px; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; margin-bottom: 16px; background: {{ $template->background_color }}; color: {{ $template->text_color }}; font-family: {{ $template->font_style }}, Arial, sans-serif; page-break-inside: avoid;">
    <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
            <td width="30%" align="left" valign="middle">
                @if(($template->logo_position === 'top-left' || $template->logo_position === 'center') && !empty($logoDataUri))
                    <img src="{{ $logoDataUri }}" alt="Logo" style="width: 84px; height: 40px; object-fit: contain;">
                @endif
            </td>
            <td width="40%" align="center" valign="middle" style="font-size: {{ $template->font_size }}px; font-weight: bold;">
                {{ $template->template_name }}
            </td>
            <td width="30%" align="right" valign="middle">
                @if($template->logo_position === 'top-right' && !empty($logoDataUri))
                    <img src="{{ $logoDataUri }}" alt="Logo" style="width: 84px; height: 40px; object-fit: contain;">
                @endif
            </td>
        </tr>
    </table>
    <hr style="border: none; border-top: 2px solid {{ $template->header_color }}; margin: 8px 0;">
    <div style="font-size: {{ max(10, $template->font_size - 2) }}px; margin-bottom: 4px;">Member: {{ $member->full_name }}</div>
    <div style="font-size: {{ max(10, $template->font_size - 2) }}px; margin-bottom: 8px;">Badge No: {{ $badgeNumber }}</div>
    @if($showDepartment)
        <div style="font-size: 11px; margin-bottom: 4px; display: block;">Department: {{ $member->department?->name ?? '-' }}</div>
    @endif
    @if($showPosition)
        <div style="font-size: 11px; margin-bottom: 8px; display: block;">Position: {{ $member->position?->name ?? '-' }}</div>
    @endif
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 8px;">
        <tr>
            <td valign="bottom" style="font-size: 10px;">{{ $footerText }}</td>
            <td align="right" valign="bottom" width="72">
                @if($showQr && !empty($qrDataUri))
                    <img src="{{ $qrDataUri }}" alt="QR Code" style="width: 64px; height: 64px; border: 2px solid {{ $template->header_color }};">
                @endif
            </td>
        </tr>
    </table>
</div>
