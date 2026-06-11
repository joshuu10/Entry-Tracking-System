<?php

namespace App\Services;

use App\Exports\MembersExport;
use App\Exports\ScanLogsExport;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ExportService
{
    public function __construct(protected ReportService $reportService) {}

    public function exportScans(string $format, array $filters): BinaryFileResponse|Response
    {
        $collection = $this->reportService->scanLogs(array_merge($filters, ['per_page' => 5000]))->getCollection();

        return match ($format) {
            'excel' => Excel::download(new ScanLogsExport($collection), 'scan-report.xlsx'),
            'csv' => Excel::download(new ScanLogsExport($collection), 'scan-report.csv', \Maatwebsite\Excel\Excel::CSV),
            'pdf' => response(Pdf::loadView('pdf.scan-report', [
                'title' => 'Scan Report',
                'filters' => $filters,
                'rows' => $collection,
                'summary' => $this->reportService->dashboard(),
            ])->output(), 200, [
                'Content-Type' => 'application/pdf',
                'Content-Disposition' => 'attachment; filename="scan-report.pdf"',
            ]),
            default => abort(422, 'Unsupported export format.'),
        };
    }

    public function exportMembers(string $format, array $filters): BinaryFileResponse|Response
    {
        $collection = $this->reportService->members(array_merge($filters, ['per_page' => 5000]))->getCollection();

        return match ($format) {
            'excel' => Excel::download(new MembersExport($collection), 'member-report.xlsx'),
            'csv' => Excel::download(new MembersExport($collection), 'member-report.csv', \Maatwebsite\Excel\Excel::CSV),
            'pdf' => response(Pdf::loadView('pdf.member-report', [
                'title' => 'Member Report',
                'filters' => $filters,
                'rows' => $collection,
            ])->output(), 200, [
                'Content-Type' => 'application/pdf',
                'Content-Disposition' => 'attachment; filename="member-report.pdf"',
            ]),
            default => abort(422, 'Unsupported export format.'),
        };
    }
}
