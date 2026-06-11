<?php

namespace App\Exports;

use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class ScanLogsExport implements FromCollection, ShouldAutoSize, WithHeadings, WithMapping
{
    public function __construct(protected Collection $rows) {}

    public function collection(): Collection
    {
        return $this->rows;
    }

    public function headings(): array
    {
        return [
            'Member Code',
            'Member Name',
            'Department',
            'Position',
            'Badge Number',
            'Scan Point',
            'Scan Date',
            'Scan Time',
            'Status',
            'Reason',
        ];
    }

    public function map($row): array
    {
        return [
            $row->member_code_snapshot,
            $row->member_name_snapshot,
            $row->department_name_snapshot,
            $row->position_name_snapshot,
            $row->badge_number_snapshot,
            $row->scan_point_name_snapshot,
            optional($row->scan_date)->format('Y-m-d'),
            $row->scan_time,
            $row->scan_status->value,
            $row->reason,
        ];
    }
}
