<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\BadgeTemplate\PreviewBadgeTemplateRequest;
use App\Http\Requests\BadgeTemplate\StoreBadgeTemplateRequest;
use App\Http\Requests\BadgeTemplate\UpdateBadgeTemplateRequest;
use App\Http\Resources\BadgeTemplateResource;
use App\Models\BadgeTemplate;
use App\Models\Member;
use App\RecordStatus;
use App\Services\ActivityLogService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class BadgeTemplateController extends Controller
{
    public function __construct(protected ActivityLogService $activityLogService) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', BadgeTemplate::class);
        $rows = BadgeTemplate::query()->with('creator')->latest('id')->paginate((int) $request->integer('per_page', 15));

        return BadgeTemplateResource::collection($rows);
    }

    /**
     * Display the specified resource.
     */
    public function store(StoreBadgeTemplateRequest $request)
    {
        $this->authorize('create', BadgeTemplate::class);
        $data = $request->validated();
        $data['created_by'] = $request->user()->id;
        $data['status'] = $data['status'] ?? RecordStatus::ACTIVE;
        $row = BadgeTemplate::create($data);
        $this->activityLogService->log('badge_template.created', "Created badge template {$row->template_name}.", $request->user(), $request, $row);

        return BadgeTemplateResource::make($row->load('creator'))->response()->setStatusCode(201);
    }

    /**
     * Update the specified resource in storage.
     */
    public function show(BadgeTemplate $badgeTemplate)
    {
        $this->authorize('view', $badgeTemplate);
        return BadgeTemplateResource::make($badgeTemplate->load('creator'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function update(UpdateBadgeTemplateRequest $request, BadgeTemplate $badgeTemplate)
    {
        $this->authorize('update', $badgeTemplate);
        $badgeTemplate->update($request->validated());

        return BadgeTemplateResource::make($badgeTemplate->refresh()->load('creator'));
    }

    public function preview(PreviewBadgeTemplateRequest $request, BadgeTemplate $badgeTemplate)
    {
        $this->authorize('view', $badgeTemplate);
        $member = $request->input('member_id') ? Member::with(['department', 'position'])->findOrFail($request->integer('member_id')) : null;

        return response(Pdf::loadView('pdf.badge-template-preview', [
            'template' => $badgeTemplate,
            'member' => $member,
        ])->output(), 200, ['Content-Type' => 'application/pdf']);
    }

    public function uploadLogo(Request $request)
    {
        $this->authorize('create', BadgeTemplate::class);
        $request->validate([
            'logo' => ['required', 'image', 'max:2048'],
        ]);

        $path = $request->file('logo')->store('badge-templates/logos', 'public');
        $publicPath = Storage::url($path);

        return response()->json([
            'path' => $path,
            'url' => $request->root().$publicPath,
        ], 201);
    }

    public function destroy(Request $request, BadgeTemplate $badgeTemplate)
    {
        $this->authorize('delete', $badgeTemplate);
        $badgeTemplate->delete();

        return response()->json(['message' => 'Badge template deleted.']);
    }
}
