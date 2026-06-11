<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\User\StoreUserRequest;
use App\Http\Requests\User\UpdateUserRequest;
use App\Http\Requests\User\UpdateUserStatusRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function __construct(protected ActivityLogService $activityLogService) {}

    public function index(Request $request)
    {
        $users = User::query()
            ->when($request->string('search')->toString(), function ($query, $search) {
                $query->where(function ($nested) use ($search) {
                    $nested->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->latest('id')
            ->paginate((int) $request->integer('per_page', 15));

        return UserResource::collection($users);
    }

    public function store(StoreUserRequest $request)
    {
        $this->authorize('create', User::class);
        $user = User::create($request->validated());
        $user->syncRoles([$user->role->value]);
        $this->activityLogService->log('user.created', "Created user {$user->email}.", $request->user(), $request, $user);

        return UserResource::make($user)->response()->setStatusCode(201);
    }

    public function show(User $user)
    {
        $this->authorize('view', $user);

        return UserResource::make($user);
    }

    public function update(UpdateUserRequest $request, User $user)
    {
        $this->authorize('update', $user);
        $data = $request->validated();
        if (! filled($data['password'] ?? null)) {
            unset($data['password']);
        }

        $user->update($data);
        $user->syncRoles([$user->role->value]);
        $this->activityLogService->log('user.updated', "Updated user {$user->email}.", $request->user(), $request, $user);

        return UserResource::make($user->refresh());
    }

    public function updateStatus(UpdateUserStatusRequest $request, User $user)
    {
        $this->authorize('update', $user);
        $user->update($request->validated());
        $this->activityLogService->log('user.status.updated', "Updated user status for {$user->email}.", $request->user(), $request, $user);

        return UserResource::make($user->refresh());
    }

    public function destroy(Request $request, User $user)
    {
        $this->authorize('delete', $user);
        $user->delete();
        $this->activityLogService->log('user.deleted', "Deleted user {$user->email}.", $request->user(), $request, $user);

        return response()->json(['message' => 'User deleted.']);
    }
}
