<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ScanPoint\StoreScanPointRequest;
use App\Http\Requests\ScanPoint\UpdateScanPointRequest;
use App\Http\Resources\ScanPointResource;
use App\Models\ScanPoint;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;

class ScanPointController extends Controller
{
    public function __construct(protected ActivityLogService $activityLogService) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', ScanPoint::class);
        $rows = ScanPoint::query()
            ->when($request->string('search')->toString(), fn ($q, $s) => $q->where('name', 'like', "%{$s}%"))
            ->latest('id')
            ->paginate((int) $request->integer('per_page', 15));

        return ScanPointResource::collection($rows);
    }

    /**
     * Display the specified resource.
     */
    public function store(StoreScanPointRequest $request)
    {
        $this->authorize('create', ScanPoint::class);
        $row = ScanPoint::create($request->validated());
        $this->activityLogService->log('scan_point.created', "Created scan point {$row->name}.", $request->user(), $request, $row);

        return ScanPointResource::make($row)->response()->setStatusCode(201);
    }

    /**
     * Update the specified resource in storage.
     */
    public function show(ScanPoint $scanPoint)
    {
        $this->authorize('view', $scanPoint);
        return ScanPointResource::make($scanPoint);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function update(UpdateScanPointRequest $request, ScanPoint $scanPoint)
    {
        $this->authorize('update', $scanPoint);
        $scanPoint->update($request->validated());
        $this->activityLogService->log('scan_point.updated', "Updated scan point {$scanPoint->name}.", $request->user(), $request, $scanPoint);

        return ScanPointResource::make($scanPoint->refresh());
    }

    public function destroy(Request $request, ScanPoint $scanPoint)
    {
        $this->authorize('delete', $scanPoint);
        $scanPoint->delete();
        $this->activityLogService->log('scan_point.deleted', "Deleted scan point {$scanPoint->name}.", $request->user(), $request, $scanPoint);

        return response()->json(['message' => 'Scan point deleted.']);
    }
}
