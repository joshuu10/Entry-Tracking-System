<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Scan\HistoryScansRequest;
use App\Http\Requests\Scan\RecordScanRequest;
use App\Http\Requests\Scan\ValidateScanRequest;
use App\Http\Resources\ScanLogResource;
use App\Models\ScanLog;
use App\Services\ReportService;
use App\Services\ScanValidationService;

class ScanController extends Controller
{
    public function __construct(
        protected ScanValidationService $scanValidationService,
        protected ReportService $reportService,
    ) {}

    public function validateScan(ValidateScanRequest $request)
    {
        return response()->json($this->scanValidationService->validate(
            $request->validated('qr_code_value'),
            (int) $request->validated('scan_point_id'),
        ));
    }

    public function record(RecordScanRequest $request)
    {
        $this->authorize('create', ScanLog::class);
        $log = $this->scanValidationService->record(
            $request->validated('qr_code_value'),
            (int) $request->validated('scan_point_id'),
            $request->user(),
        );

        return ScanLogResource::make($log)->response()->setStatusCode(201);
    }

    public function history(HistoryScansRequest $request)
    {
        $this->authorize('viewAny', ScanLog::class);
        $logs = $this->reportService->scanLogs($request->validated());

        return ScanLogResource::collection($logs);
    }
}
