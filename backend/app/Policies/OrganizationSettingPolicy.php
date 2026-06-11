<?php

namespace App\Policies;

use App\Models\OrganizationSetting;
use App\Models\User;

class OrganizationSettingPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, OrganizationSetting $organizationSetting): bool
    {
        return true;
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->canManageSystem();
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, OrganizationSetting $organizationSetting): bool
    {
        return $user->canManageSystem();
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, OrganizationSetting $organizationSetting): bool
    {
        return false;
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, OrganizationSetting $organizationSetting): bool
    {
        return false;
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, OrganizationSetting $organizationSetting): bool
    {
        return false;
    }
}
