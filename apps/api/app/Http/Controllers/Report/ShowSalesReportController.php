<?php

namespace App\Http\Controllers\Report;

use App\Actions\Report\ShowSalesReportAction;
use App\Enums\UserType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Report\SalesReportRequest;
use App\Http\Resources\SalesReportResource;

final class ShowSalesReportController extends Controller
{
    public function __invoke(SalesReportRequest $request, ShowSalesReportAction $action): SalesReportResource
    {
        $user = $request->user();
        $companyId = $user->getAttribute('user_type') === UserType::Company
            ? (int) $user->getAuthIdentifier()
            : null;

        return new SalesReportResource($action->execute($request->toDto(), $companyId));
    }
}
