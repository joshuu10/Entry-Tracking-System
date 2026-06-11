<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Member\StoreMemberRequest;
use App\Http\Requests\Member\UpdateMemberRequest;
use App\Http\Requests\Member\UpdateMemberStatusRequest;
use App\Http\Resources\MemberResource;
use App\Models\Member;
use App\RecordStatus;
use App\Services\ActivityLogService;
use App\Services\MemberCodeService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MemberController extends Controller
{
    public function __construct(
        protected MemberCodeService $memberCodeService,
        protected ActivityLogService $activityLogService,
    ) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', Member::class);
        $members = Member::query()
            ->with(['department', 'position', 'badges'])
            ->when($request->string('search')->toString(), function ($query, $search) {
                $query->where(function ($nested) use ($search) {
                    $nested->where('full_name', 'like', "%{$search}%")
                        ->orWhere('member_code', 'like', "%{$search}%")
                        ->orWhere('badge_number', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                });
            })
            ->when($request->input('department_id'), fn ($q, $v) => $q->where('department_id', $v))
            ->when($request->input('position_id'), fn ($q, $v) => $q->where('position_id', $v))
            ->when($request->input('status'), fn ($q, $v) => $q->where('status', $v))
            ->latest('id')
            ->paginate((int) $request->integer('per_page', 15));

        return MemberResource::collection($members);
    }

    public function store(StoreMemberRequest $request)
    {
        $this->authorize('create', Member::class);
        $data = $request->validated();
        if ($request->hasFile('photo')) {
            $data['photo_path'] = $request->file('photo')->store('members/photos', 'public');
        }

        $data['member_code'] = $this->memberCodeService->generate();
        $data['status'] = $data['status'] ?? RecordStatus::ACTIVE;
        $member = Member::create($data);
        $this->activityLogService->log('member.created', "Created member {$member->member_code}.", $request->user(), $request, $member);

        return MemberResource::make($member->load(['department', 'position', 'badges']))->response()->setStatusCode(201);
    }

    public function show(Member $member)
    {
        $this->authorize('view', $member);
        return MemberResource::make($member->load(['department', 'position', 'badges']));
    }

    public function update(UpdateMemberRequest $request, Member $member)
    {
        $this->authorize('update', $member);
        $data = $request->validated();
        if ($request->hasFile('photo')) {
            if ($member->photo_path) {
                Storage::disk('public')->delete($member->photo_path);
            }
            $data['photo_path'] = $request->file('photo')->store('members/photos', 'public');
        }

        $member->update($data);
        $this->activityLogService->log('member.updated', "Updated member {$member->member_code}.", $request->user(), $request, $member);

        return MemberResource::make($member->refresh()->load(['department', 'position', 'badges']));
    }

    public function updateStatus(UpdateMemberStatusRequest $request, Member $member)
    {
        $this->authorize('update', $member);
        $member->update($request->validated());
        $this->activityLogService->log('member.status.updated', "Updated member status for {$member->member_code}.", $request->user(), $request, $member);

        return MemberResource::make($member->refresh()->load(['department', 'position', 'badges']));
    }

    public function destroy(Request $request, Member $member)
    {
        $this->authorize('delete', $member);
        $member->delete();
        $this->activityLogService->log('member.deleted', "Deleted member {$member->member_code}.", $request->user(), $request, $member);

        return response()->json(['message' => 'Member deleted.']);
    }
}
