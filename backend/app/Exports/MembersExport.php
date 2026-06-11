<?php

namespace App\Exports;

use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class MembersExport implements FromCollection, ShouldAutoSize, WithHeadings, WithMapping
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
            'Full Name',
            'Phone',
            'Email',
            'Department',
            'Position',
            'Badge Number',
            'Status',
        ];
    }

    public function map($row): array
    {
        return [
            $row->member_code,
            $row->full_name,
            $row->phone,
            $row->email,
            $row->department?->name,
            $row->position?->name,
            $row->badge_number,
            $row->status->value,
        ];
    }
}
