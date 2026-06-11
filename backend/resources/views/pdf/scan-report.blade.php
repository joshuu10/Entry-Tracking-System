<!doctype html>
<html>
<head><meta charset="utf-8"><title>{{ $title ?? 'Scan Report' }}</title></head>
<body>
<h2>{{ $title ?? 'Scan Report' }}</h2>
<table width="100%" border="1" cellspacing="0" cellpadding="4">
    <tr><th>Date</th><th>Member</th><th>Code</th><th>Point</th><th>Status</th></tr>
    @foreach($rows as $row)
        <tr>
            <td>{{ $row->scan_datetime }}</td>
            <td>{{ $row->member_name_snapshot }}</td>
            <td>{{ $row->member_code_snapshot }}</td>
            <td>{{ $row->scan_point_name_snapshot }}</td>
            <td>{{ $row->scan_status->value ?? $row->scan_status }}</td>
        </tr>
    @endforeach
</table>
</body>
</html>
