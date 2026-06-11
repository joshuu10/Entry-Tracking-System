<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Department\StoreDepartmentRequest;
use App\Http\Requests\Department\UpdateDepartmentRequest;
use App\Http\Resources\DepartmentResource;
use App\Models\Department;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;

class DepartmentController extends Controller
{
    public function __construct(protected ActivityLogService $activityLogService) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', Department::class);
        $rows = Department::query()
            ->when($request->string('search')->toString(), fn ($q, $s) => $q->where('name', 'like', "%{$s}%"))
            ->latest('id')
            ->paginate((int) $request->integer('per_page', 15));

        return DepartmentResource::collection($rows);
    }

    /**
     * Display the specified resource.
     */
    public function store(StoreDepartmentRequest $request)
    {
        $this->authorize('create', Department::class);
        $row = Department::create($request->validated());
        $this->activityLogService->log('department.created', "Created department {$row->name}.", $request->user(), $request, $row);

        return DepartmentResource::make($row)->response()->setStatusCode(201);
    }

    /**
     * Update the specified resource in storage.
     */
    public function show(Department $department)
    {
        $this->authorize('view', $department);
        return DepartmentResource::make($department);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function update(UpdateDepartmentRequest $request, Department $department)
    {
        $this->authorize('update', $department);
        $department->update($request->validated());
        $this->activityLogService->log('department.updated', "Updated department {$department->name}.", $request->user(), $request, $department);

        return DepartmentResource::make($department->refresh());
    }

    public function destroy(Request $request, Department $department)
    {
        $this->authorize('delete', $department);
        $department->delete();
        $this->activityLogService->log('department.deleted', "Deleted department {$department->name}.", $request->user(), $request, $department);

        return response()->json(['message' => 'Department deleted.']);
    }
}
