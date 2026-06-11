<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        $roles = collect(func_get_args())
            ->slice(2)
            ->flatMap(fn (mixed $role) => explode(',', (string) $role))
            ->filter()
            ->values();

        if (! $user || ! $user->hasAnyRole($roles->all())) {
            return response()->json([
                'message' => 'You are not authorized to access this resource.',
            ], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}
