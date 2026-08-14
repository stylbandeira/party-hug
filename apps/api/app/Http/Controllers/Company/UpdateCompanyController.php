<?php

namespace App\Http\Controllers\Company;

use App\Enums\UserType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Company\SaveCompanyRequest;
use App\Http\Resources\UserResource;
use App\Models\User;

final class UpdateCompanyController extends Controller
{
    public function __invoke(SaveCompanyRequest $request, User $company): UserResource
    {
        $userType = $company->getAttribute('user_type');
        abort_unless($userType instanceof UserType && $userType === UserType::Company, 404);
        $data = $request->validated();
        unset($data['password_confirmation']);
        if (empty($data['password'])) {
            unset($data['password']);
        }
        $company->update($data);

        return new UserResource($company->refresh());
    }
}
