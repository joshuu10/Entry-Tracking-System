<?php

use App\Http\Controllers\Api\ActivityLogController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BadgeController;
use App\Http\Controllers\Api\BadgeTemplateController;
use App\Http\Controllers\Api\DepartmentController;
use App\Http\Controllers\Api\MemberController;
use App\Http\Controllers\Api\OrganizationSettingController;
use App\Http\Controllers\Api\PositionController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\ScanController;
use App\Http\Controllers\Api\ScanPointController;
use App\Http\Controllers\Api\ScanSettingController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');
Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:login');
Route::post('/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:login');
Route::prefix('auth')->middleware('throttle:login')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);
});

Route::middleware(['auth:sanctum', 'active'])->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::prefix('auth')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::put('/profile', [AuthController::class, 'updateProfile']);
        Route::patch('/profile', [AuthController::class, 'updateProfile']);
        Route::put('/password', [AuthController::class, 'updatePassword']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });

    Route::put('/profile', [AuthController::class, 'updateProfile']);
    Route::patch('/profile', [AuthController::class, 'updateProfile']);
    Route::put('/password', [AuthController::class, 'updatePassword']);

    Route::apiResource('users', UserController::class);
    Route::patch('users/{user}/status', [UserController::class, 'updateStatus']);

    Route::apiResource('members', MemberController::class);
    Route::patch('members/{member}/status', [MemberController::class, 'updateStatus']);

    Route::apiResource('departments', DepartmentController::class);
    Route::apiResource('positions', PositionController::class);
    Route::apiResource('scan-points', ScanPointController::class);
    Route::apiResource('scan_points', ScanPointController::class);
    Route::apiResource('badge-templates', BadgeTemplateController::class);
    Route::apiResource('badge_templates', BadgeTemplateController::class);
    Route::post('badge-templates/{badge_template}/preview', [BadgeTemplateController::class, 'preview']);
    Route::post('badge-templates/logo', [BadgeTemplateController::class, 'uploadLogo']);
    Route::apiResource('scan-settings', ScanSettingController::class);
    Route::apiResource('scan_settings', ScanSettingController::class);

    Route::get('organization-settings', [OrganizationSettingController::class, 'show']);
    Route::put('organization-settings', [OrganizationSettingController::class, 'update']);
    Route::post('organization-settings/logo', [OrganizationSettingController::class, 'uploadLogo']);
    Route::get('organization_settings', [OrganizationSettingController::class, 'show']);
    Route::put('organization_settings', [OrganizationSettingController::class, 'update']);
    Route::post('organization_settings/logo', [OrganizationSettingController::class, 'uploadLogo']);

    Route::get('badges', [BadgeController::class, 'index']);
    Route::post('members/{member}/badges/generate', [BadgeController::class, 'generate']);
    Route::post('badges/generate/{member}', [BadgeController::class, 'generate']);
    Route::post('badges/{badge}/print', [BadgeController::class, 'print']);
    Route::post('badges/print-member', [BadgeController::class, 'printForMember']);
    Route::post('badges/bulk-print', [BadgeController::class, 'bulkPrint']);
    Route::post('badges/bulk-print-by-group', [BadgeController::class, 'bulkPrintByGroup']);

    Route::middleware('throttle:scans')->group(function () {
        Route::post('scans/validate', [ScanController::class, 'validateScan']);
        Route::post('scans/record', [ScanController::class, 'record']);
    });
    Route::get('scans/history', [ScanController::class, 'history']);

    Route::get('reports/dashboard', [ReportController::class, 'dashboard']);
    Route::get('reports/scans', [ReportController::class, 'scans']);
    Route::get('reports/members', [ReportController::class, 'members']);
    Route::get('reports/charts', [ReportController::class, 'charts']);
    Route::get('reports/scans/export/{format}', [ReportController::class, 'exportScans']);
    Route::get('reports/members/export/{format}', [ReportController::class, 'exportMembers']);
    Route::get('reports/export/pdf', [ReportController::class, 'exportScans'])->defaults('format', 'pdf');
    Route::get('reports/export/excel', [ReportController::class, 'exportScans'])->defaults('format', 'excel');
    Route::get('reports/export/csv', [ReportController::class, 'exportScans'])->defaults('format', 'csv');

    Route::get('activity-logs', [ActivityLogController::class, 'index']);
});
