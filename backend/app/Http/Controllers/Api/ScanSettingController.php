<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ScanSetting\StoreScanSettingRequest;
use App\Http\Requests\ScanSetting\UpdateScanSettingRequest;
use App\Http\Resources\ScanSettingResource;
use App\Models\ScanSetting;
use Illuminate\Http\Request;

class ScanSettingController extends Controller
{
    public function __construct() {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', ScanSetting::class);
        return ScanSettingResource::collection(
            ScanSetting::with(['department', 'position', 'member', 'creator'])
                ->latest('id')
                ->paginate((int) $request->integer('per_page', 15))
        );
    }

    /**
     * Display the specified resource.
     */
    public function store(StoreScanSettingRequest $request)
    {
        $this->authorize('create', ScanSetting::class);
        $data = $request->validated();
        $data['created_by'] = $request->user()->id;

        return ScanSettingResource::make(
            ScanSetting::create($data)->load(['department', 'position', 'member', 'creator'])
        )->response()->setStatusCode(201);
    }

    /**
     * Update the specified resource in storage.
     */
    public function show(ScanSetting $scanSetting)
    {
        $this->authorize('view', $scanSetting);
        return ScanSettingResource::make($scanSetting->load(['department', 'position', 'member', 'creator']));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function update(UpdateScanSettingRequest $request, ScanSetting $scanSetting)
    {
        $this->authorize('update', $scanSetting);
        $scanSetting->update($request->validated());

        return ScanSettingResource::make($scanSetting->refresh()->load(['department', 'position', 'member', 'creator']));
    }

    public function destroy(ScanSetting $scanSetting)
    {
        $this->authorize('delete', $scanSetting);
        $scanSetting->delete();

        return response()->json(['message' => 'Scan setting deleted.']);
    }
}
