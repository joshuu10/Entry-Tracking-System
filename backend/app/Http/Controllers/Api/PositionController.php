<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Position\StorePositionRequest;
use App\Http\Requests\Position\UpdatePositionRequest;
use App\Http\Resources\PositionResource;
use App\Models\Position;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;

class PositionController extends Controller
{
    public function __construct(protected ActivityLogService $activityLogService) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', Position::class);
        $rows = Position::query()
            ->when($request->string('search')->toString(), fn ($q, $s) => $q->where('name', 'like', "%{$s}%"))
            ->latest('id')
            ->paginate((int) $request->integer('per_page', 15));

        return PositionResource::collection($rows);
    }

    /**
     * Display the specified resource.
     */
    public function store(StorePositionRequest $request)
    {
        $this->authorize('create', Position::class);
        $row = Position::create($request->validated());
        $this->activityLogService->log('position.created', "Created position {$row->name}.", $request->user(), $request, $row);

        return PositionResource::make($row)->response()->setStatusCode(201);
    }

    /**
     * Update the specified resource in storage.
     */
    public function show(Position $position)
    {
        $this->authorize('view', $position);
        return PositionResource::make($position);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function update(UpdatePositionRequest $request, Position $position)
    {
        $this->authorize('update', $position);
        $position->update($request->validated());
        $this->activityLogService->log('position.updated', "Updated position {$position->name}.", $request->user(), $request, $position);

        return PositionResource::make($position->refresh());
    }

    public function destroy(Request $request, Position $position)
    {
        $this->authorize('delete', $position);
        $position->delete();
        $this->activityLogService->log('position.deleted', "Deleted position {$position->name}.", $request->user(), $request, $position);

        return response()->json(['message' => 'Position deleted.']);
    }
}
