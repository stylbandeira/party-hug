<?php

use App\Http\Controllers\Auth\AuthenticatedUserController;
use App\Http\Controllers\Auth\LegacyAuthenticatedUserController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\LogoutController;
use App\Http\Controllers\Auth\RegisterUserController;
use App\Http\Controllers\ConsumptionCard\AddCardCreditController;
use App\Http\Controllers\ConsumptionCard\DebitCardConsumptionController;
use App\Http\Controllers\ConsumptionCard\ListConsumptionCardsController;
use App\Http\Controllers\ConsumptionCard\ShowConsumptionCardController;
use App\Http\Controllers\ConsumptionTransaction\ListConsumptionTransactionsController;
use App\Http\Controllers\Event\CreateEventController;
use App\Http\Controllers\Event\DeleteEventController;
use App\Http\Controllers\Event\ListEventCardReportController;
use App\Http\Controllers\Event\ListEventHistoryController;
use App\Http\Controllers\Event\ListEventSalesSummaryController;
use App\Http\Controllers\Event\ListEventsController;
use App\Http\Controllers\Event\ListEventTicketSummaryController;
use App\Http\Controllers\Event\ShowEventController;
use App\Http\Controllers\Event\ShowEventFinancialReportController;
use App\Http\Controllers\Event\ShowEventSummaryController;
use App\Http\Controllers\Event\UpdateEventController;
use App\Http\Controllers\Profile\ShowProfileController;
use App\Http\Controllers\Profile\UpdateProfileController;
use App\Http\Controllers\System\HealthController;
use App\Http\Controllers\TicketBatch\CreateTicketBatchController;
use App\Http\Controllers\TicketBatch\DeleteTicketBatchController;
use App\Http\Controllers\TicketBatch\ListTicketBatchesController;
use App\Http\Controllers\TicketBatch\UpdateTicketBatchController;
use App\Http\Controllers\TicketType\CreateTicketTypeController;
use App\Http\Controllers\TicketType\DeleteTicketTypeController;
use App\Http\Controllers\TicketType\ListTicketTypesController;
use App\Http\Controllers\TicketType\UpdateTicketTypeController;
use Illuminate\Support\Facades\Route;

Route::post('/login', LoginController::class);
Route::post('/register', RegisterUserController::class);
Route::post('/logout', LogoutController::class)->middleware('auth:sanctum');
Route::get('/me', AuthenticatedUserController::class)->middleware('auth:sanctum');
Route::get('/profile', ShowProfileController::class)->middleware('auth:sanctum');
Route::patch('/profile', UpdateProfileController::class)->middleware('auth:sanctum');
Route::post('/events', CreateEventController::class)->middleware(['auth:sanctum', 'profile:admin']);
Route::get('/events', ListEventsController::class)->middleware(['auth:sanctum', 'profile:admin']);
Route::get('/events/history', ListEventHistoryController::class)->middleware(['auth:sanctum', 'profile:admin']);
Route::get('/events/{event}/summary', ShowEventSummaryController::class)->middleware(['auth:sanctum', 'profile:admin']);
Route::get('/events/{event}/sales-summary', ListEventSalesSummaryController::class)->middleware(['auth:sanctum', 'profile:admin']);
Route::get('/events/{event}/ticket-summary', ListEventTicketSummaryController::class)->middleware(['auth:sanctum', 'profile:admin']);
Route::get('/events/{event}/financial-report', ShowEventFinancialReportController::class)->middleware(['auth:sanctum', 'profile:admin']);
Route::get('/events/{event}/card-report', ListEventCardReportController::class)->middleware(['auth:sanctum', 'profile:admin']);
Route::get('/events/{event}', ShowEventController::class)->middleware(['auth:sanctum', 'profile:admin']);
Route::match(['put', 'patch'], '/events/{event}', UpdateEventController::class)
    ->middleware(['auth:sanctum', 'profile:admin']);
Route::delete('/events/{event}', DeleteEventController::class)
    ->middleware(['auth:sanctum', 'profile:admin']);
Route::get('/events/{event}/cards', ListConsumptionCardsController::class)
    ->middleware(['auth:sanctum', 'profile:admin']);
Route::get('/cards/{card}', ShowConsumptionCardController::class)
    ->middleware(['auth:sanctum', 'profile:admin']);
Route::post('/cards/{card}/credits', AddCardCreditController::class)
    ->middleware(['auth:sanctum', 'profile:admin']);
Route::get('/cards/{card}/transactions', ListConsumptionTransactionsController::class)
    ->middleware(['auth:sanctum', 'profile:admin,client']);
Route::post('/cards/{card}/transactions', DebitCardConsumptionController::class)
    ->middleware(['auth:sanctum', 'profile:admin']);

Route::prefix('/events/{event}/ticket-types')
    ->middleware(['auth:sanctum', 'profile:admin'])
    ->scopeBindings()
    ->group(function (): void {
        Route::get('/', ListTicketTypesController::class);
        Route::post('/', CreateTicketTypeController::class);
        Route::match(['put', 'patch'], '/{ticketType}', UpdateTicketTypeController::class);
        Route::delete('/{ticketType}', DeleteTicketTypeController::class);
    });

Route::prefix('/events/{event}/ticket-types/{ticketType}/batches')
    ->middleware(['auth:sanctum', 'profile:admin'])
    ->scopeBindings()
    ->group(function (): void {
        Route::get('/', ListTicketBatchesController::class);
        Route::post('/', CreateTicketBatchController::class);
        Route::match(['put', 'patch'], '/{batch}', UpdateTicketBatchController::class);
        Route::delete('/{batch}', DeleteTicketBatchController::class);
    });

Route::get('/user', LegacyAuthenticatedUserController::class)->middleware('auth:sanctum');

Route::get('/health', HealthController::class);

Route::get('/health', function () {
    return response()->json([
        'service' => 'party-hug-api',
        'status' => 'ok',
        'timestamp' => now()->toIso8601String(),
    ]);
});
