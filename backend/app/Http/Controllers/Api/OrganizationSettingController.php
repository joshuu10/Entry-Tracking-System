<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\OrganizationSetting\UpdateOrganizationSettingRequest;
use App\Http\Requests\OrganizationSetting\UploadOrganizationLogoRequest;
use App\Http\Resources\OrganizationSettingResource;
use App\Models\OrganizationSetting;
use Illuminate\Support\Facades\Storage;

class OrganizationSettingController extends Controller
{
    public function show()
    {
        $setting = OrganizationSetting::query()->firstOrCreate([], [
            'organization_name' => config('app.name'),
            'timezone' => 'Africa/Dar_es_Salaam',
        ]);
        $this->authorize('view', $setting);

        return OrganizationSettingResource::make($setting);
    }

    public function update(UpdateOrganizationSettingRequest $request)
    {
        $setting = OrganizationSetting::query()->firstOrCreate([], [
            'organization_name' => config('app.name'),
            'timezone' => 'Africa/Dar_es_Salaam',
        ]);
        $this->authorize('update', $setting);
        $setting->update($request->validated());

        return OrganizationSettingResource::make($setting->refresh());
    }

    public function uploadLogo(UploadOrganizationLogoRequest $request)
    {
        $setting = OrganizationSetting::query()->firstOrCreate([], [
            'organization_name' => config('app.name'),
            'timezone' => 'Africa/Dar_es_Salaam',
        ]);
        $this->authorize('update', $setting);

        if ($setting->logo_path) {
            Storage::disk('public')->delete($setting->logo_path);
        }
        $path = $request->file('logo')->store('organization', 'public');
        $setting->update(['logo_path' => $path]);

        return OrganizationSettingResource::make($setting->refresh());
    }
}
