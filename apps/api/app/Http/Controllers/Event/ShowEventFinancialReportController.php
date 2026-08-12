<?php

namespace App\Http\Controllers\Event;

use App\Actions\Event\ShowEventFinancialReportAction;
use App\Http\Controllers\Controller;
use App\Http\Resources\EventFinancialReportResource;
use App\Models\Event;

final class ShowEventFinancialReportController extends Controller
{
    public function __invoke(Event $event, ShowEventFinancialReportAction $action): EventFinancialReportResource
    {
        return new EventFinancialReportResource($action->execute($event));
    }
}
