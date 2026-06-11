<?php

namespace App\Http\Controllers\Api;

use App\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Report\FilterReportRequest;
use App\Http\Resources\MemberResource;
use App\Http\Resources\ScanLogResource;
use App\Services\ExportService;
use App\Services\ReportService;

class ReportController extends Controller
{
    public function __construct(
        protected ReportService $reportService,
        protected ExportService $exportService,
    ) {}

    public function dashboard()
    {
        $user = request()->user();
        ($user->can('reports.view') || $user->hasAnyAppRole(UserRole::SUPER_ADMIN, UserRole::ADMIN, UserRole::ACCOUNTANT))
            || abort(403, 'Not authorized to view reports.');
        return response()->json($this->reportService->dashboard());
    }

    public function scans(FilterReportRequest $request)
    {
        $user = $request->user();
        ($user->can('reports.view') || $user->hasAnyAppRole(UserRole::SUPER_ADMIN, UserRole::ADMIN, UserRole::ACCOUNTANT))
            || abort(403, 'Not authorized to view reports.');
        return ScanLogResource::collection($this->reportService->scanLogs($request->validated()));
    }

    public function members(FilterReportRequest $request)
    {
        $user = $request->user();
        ($user->can('reports.view') || $user->hasAnyAppRole(UserRole::SUPER_ADMIN, UserRole::ADMIN, UserRole::ACCOUNTANT))
            || abort(403, 'Not authorized to view reports.');
        return MemberResource::collection($this->reportService->members($request->validated()));
    }

    public function charts(FilterReportRequest $request)
    {
        $user = $request->user();
        ($user->can('reports.view') || $user->hasAnyAppRole(UserRole::SUPER_ADMIN, UserRole::ADMIN, UserRole::ACCOUNTANT))
            || abort(403, 'Not authorized to view reports.');
        return response()->json($this->reportService->charts($request->validated()));
    }

    public function exportScans(FilterReportRequest $request, string $format)
    {
        $user = $request->user();
        ($user->can('reports.export') || $user->hasAnyAppRole(UserRole::SUPER_ADMIN, UserRole::ADMIN))
            || abort(403, 'Not authorized to export scans.');

        return $this->exportService->exportScans($format, $request->validated());
    }

    public function exportMembers(FilterReportRequest $request, string $format)
    {
        $user = $request->user();
        ($user->can('reports.export') || $user->hasAnyAppRole(UserRole::SUPER_ADMIN, UserRole::ADMIN))
            || abort(403, 'Not authorized to export members.');

        return $this->exportService->exportMembers($format, $request->validated());
    }
}
