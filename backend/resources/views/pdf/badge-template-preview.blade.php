<!doctype html>
<html>
<head><meta charset="utf-8"><title>Badge Template Preview</title></head>
<body>
<h2>{{ $template->template_name }}</h2>
<p>Orientation: {{ $template->orientation->value ?? $template->orientation }}</p>
<p>Font: {{ $template->font_style }} ({{ $template->font_size }})</p>
@if($member)
    <hr>
    <p>Sample member: {{ $member->full_name }} ({{ $member->member_code }})</p>
@endif
</body>
</html>
