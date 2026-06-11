<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ActivityLogResource;
use App\Models\ActivityLog;
use Illuminate\Http\Request;

class ActivityLogController extends Controller
{
    public function index(Request $request)
    {
        $query = ActivityLog::query()->with('user');
        if (! $request->user()->canManageSystem()) {
            $query->where('user_id', $request->user()->id);
        }

        $logs = $query->latest('id')->paginate((int) $request->integer('per_page', 20));

        return ActivityLogResource::collection($logs);
    }
}
