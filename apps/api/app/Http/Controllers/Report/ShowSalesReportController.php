<?php

namespace App\Http\Controllers\Report;

use App\Actions\Report\ShowSalesReportAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Report\SalesReportRequest;
use App\Http\Resources\SalesReportResource;

final class ShowSalesReportController extends Controller
{
    public function __invoke(SalesReportRequest $request, ShowSalesReportAction $action): SalesReportResource
    {
        return new SalesReportResource($action->execute($request->toDto(), (int) $request->user()->getAuthIdentifier()));
    }
}
