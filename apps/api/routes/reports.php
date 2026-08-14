<?php

use App\Http\Controllers\Report\ShowSalesReportController;
use Illuminate\Support\Facades\Route;

Route::middleware(['api', 'auth:sanctum', 'profile:admin,company'])
    ->prefix('api')
    ->group(function (): void {
        Route::get('/reports/sales', ShowSalesReportController::class);
    });
