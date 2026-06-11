<!doctype html>
<html>
<head><meta charset="utf-8"><title>{{ $title ?? 'Member Report' }}</title></head>
<body>
<h2>{{ $title ?? 'Member Report' }}</h2>
<table width="100%" border="1" cellspacing="0" cellpadding="4">
    <tr><th>Code</th><th>Name</th><th>Department</th><th>Position</th><th>Status</th></tr>
    @foreach($rows as $row)
        <tr>
            <td>{{ $row->member_code }}</td>
            <td>{{ $row->full_name }}</td>
            <td>{{ $row->department?->name }}</td>
            <td>{{ $row->position?->name }}</td>
            <td>{{ $row->status->value ?? $row->status }}</td>
        </tr>
    @endforeach
</table>
</body>
</html>
