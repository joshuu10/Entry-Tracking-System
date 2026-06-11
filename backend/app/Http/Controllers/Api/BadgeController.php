<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Badge\BulkPrintBadgesRequest;
use App\Http\Requests\Badge\BulkPrintByGroupRequest;
use App\Http\Requests\Badge\GenerateBadgeRequest;
use App\Http\Requests\Badge\PrintBadgeRequest;
use App\Http\Requests\Badge\PrintMemberBadgeRequest;
use App\RecordStatus;
use App\Services\BadgePdfAssetService;
use App\Http\Resources\BadgeResource;
use App\Models\Badge;
use App\Models\BadgeTemplate;
use App\Models\Member;
use App\Services\BadgeService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;

class BadgeController extends Controller
{
    public function __construct(
        protected BadgeService $badgeService,
        protected BadgePdfAssetService $badgePdfAssetService,
    ) {}

    public function index(Request $request)
    {
        $this->authorize('viewAny', Badge::class);
        $badges = Badge::query()->with(['member.department', 'member.position', 'template'])
            ->latest('id')
            ->paginate((int) $request->integer('per_page', 15));

        return BadgeResource::collection($badges);
    }

    public function generate(GenerateBadgeRequest $request, Member $member)
    {
        $this->authorize('create', Badge::class);
        $template = $request->input('template_id') ? BadgeTemplate::findOrFail($request->integer('template_id')) : null;
        $badge = $this->badgeService->generateForMember($member, $template, $request->user());

        return BadgeResource::make($badge)->response()->setStatusCode(201);
    }

    public function print(PrintBadgeRequest $request, Badge $badge)
    {
        $this->authorize('update', $badge);
        $badge = $this->badgeService->markPrinted($badge, $request->user())->load(['member.department', 'member.position', 'template']);

        return $this->pdfBadgeResponse($badge, 'badge-'.$badge->badge_number.'.pdf', true);
    }

    public function printForMember(PrintMemberBadgeRequest $request)
    {
        $this->authorize('create', Badge::class);
        $member = Member::with(['department', 'position'])->findOrFail($request->integer('member_id'));
        $template = BadgeTemplate::findOrFail($request->integer('template_id'));
        $badge = $this->badgeService->ensureBadgeForMember($member, $template, $request->user());
        $badge = $this->badgeService->markPrinted($badge, $request->user())->load(['member.department', 'member.position', 'template']);

        return $this->pdfBadgeResponse($badge, 'badge-'.$badge->badge_number.'.pdf', true);
    }

    public function bulkPrint(BulkPrintBadgesRequest $request)
    {
        $this->authorize('create', Badge::class);
        $badges = $this->badgeService->badgesForBulkPrint($request->validated('badge_ids'));
        foreach ($badges as $badge) {
            $this->badgeService->markPrinted($badge, $request->user());
        }

        return $this->pdfBadgesResponse($badges, 'badges.pdf', false);
    }

    public function bulkPrintByGroup(BulkPrintByGroupRequest $request)
    {
        $this->authorize('create', Badge::class);
        $template = BadgeTemplate::findOrFail($request->integer('template_id'));
        $membersQuery = Member::query()
            ->with(['department', 'position'])
            ->where('status', RecordStatus::ACTIVE->value);

        if ($request->input('scope') === 'department') {
            $membersQuery->where('department_id', $request->integer('scope_id'));
        } else {
            $membersQuery->where('position_id', $request->integer('scope_id'));
        }

        $badges = collect();
        foreach ($membersQuery->get() as $member) {
            $badge = $this->badgeService->ensureBadgeForMember($member, $template, $request->user());
            $badges->push($this->badgeService->markPrinted($badge, $request->user())->load(['member.department', 'member.position', 'template']));
        }

        if ($badges->isEmpty()) {
            return response()->json(['message' => 'No active members found for the selected group.'], 422);
        }

        return $this->pdfBadgesResponse($badges, 'badges-bulk.pdf', false);
    }

    protected function pdfBadgeResponse(Badge $badge, string $filename, bool $inline): \Illuminate\Http\Response
    {
        $template = $badge->template ?? BadgeTemplate::find($badge->template_id);

        if (! $template) {
            abort(422, 'Badge template is missing. Assign a template before printing.');
        }

        $assets = $this->resolvePdfAssets($template, $badge->qr_code_value);

        return response(
            Pdf::loadView('pdf.badge', [
                'badge' => $badge,
                'template' => $template,
                'member' => $badge->member,
                'badgeNumber' => $badge->badge_number,
                'logoDataUri' => $assets['logoDataUri'],
                'qrDataUri' => $assets['qrDataUri'],
            ])->setOption('isRemoteEnabled', false)->output(),
            200,
            [
                'Content-Type' => 'application/pdf',
                'Content-Disposition' => ($inline ? 'inline' : 'attachment').'; filename="'.$filename.'"',
            ],
        );
    }

    protected function pdfBadgesResponse($badges, string $filename, bool $inline): \Illuminate\Http\Response
    {
        $cards = $badges->map(function (Badge $badge) {
            $template = $badge->template;
            $assets = $this->resolvePdfAssets($template, $badge->qr_code_value);

            return [
                'badge' => $badge,
                'template' => $template,
                'member' => $badge->member,
                'badgeNumber' => $badge->badge_number,
                'logoDataUri' => $assets['logoDataUri'],
                'qrDataUri' => $assets['qrDataUri'],
            ];
        });

        return response(
            Pdf::loadView('pdf.badges', ['cards' => $cards])->setOption('isRemoteEnabled', false)->output(),
            200,
            [
                'Content-Type' => 'application/pdf',
                'Content-Disposition' => ($inline ? 'inline' : 'attachment').'; filename="'.$filename.'"',
            ],
        );
    }

    protected function resolvePdfAssets(?BadgeTemplate $template, string $qrValue): array
    {
        return [
            'logoDataUri' => $this->badgePdfAssetService->resolveLogoDataUri($template),
            'qrDataUri' => $this->badgePdfAssetService->resolveQrDataUri($qrValue, 120),
        ];
    }
}
