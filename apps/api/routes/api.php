<?php

use App\Http\Controllers\Auth\AuthenticatedUserController;
use App\Http\Controllers\Auth\LegacyAuthenticatedUserController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\LogoutController;
use App\Http\Controllers\Auth\RegisterEstablishmentController;
use App\Http\Controllers\Auth\RegisterUserController;
use App\Http\Controllers\Auth\SellerLoginController;
use App\Http\Controllers\Auth\StartImpersonationController;
use App\Http\Controllers\Auth\StopImpersonationController;
use App\Http\Controllers\Checkout\AuthorizeCheckoutSessionController;
use App\Http\Controllers\Checkout\ListClientPaymentsController;
use App\Http\Controllers\Checkout\ShowClientCheckoutSessionController;
use App\Http\Controllers\Company\CreateCompanyController;
use App\Http\Controllers\Company\ListCompaniesController;
use App\Http\Controllers\Company\UpdateCompanyController;
use App\Http\Controllers\ConsumptionCard\AddCardCreditController;
use App\Http\Controllers\ConsumptionCard\DebitCardConsumptionController;
use App\Http\Controllers\ConsumptionCard\ListConsumptionCardsController;
use App\Http\Controllers\ConsumptionCard\ListMyConsumptionCardsController;
use App\Http\Controllers\ConsumptionCard\ShowConsumptionCardController;
use App\Http\Controllers\ConsumptionTransaction\ListConsumptionTransactionsController;
use App\Http\Controllers\Event\BuyEventTicketsController;
use App\Http\Controllers\Event\CreateEventController;
use App\Http\Controllers\Event\DeleteEventController;
use App\Http\Controllers\Event\ListEventCardReportController;
use App\Http\Controllers\Event\ListEventHistoryController;
use App\Http\Controllers\Event\ListEventSalesSummaryController;
use App\Http\Controllers\Event\ListEventsController;
use App\Http\Controllers\Event\ListEventTicketSummaryController;
use App\Http\Controllers\Event\ListMyEventTicketsController;
use App\Http\Controllers\Event\ListPublicEventsController;
use App\Http\Controllers\Event\PublishEventController;
use App\Http\Controllers\Event\RemoveEventProductController;
use App\Http\Controllers\Event\ShowEventController;
use App\Http\Controllers\Event\ShowEventFinancialReportController;
use App\Http\Controllers\Event\ShowEventSummaryController;
use App\Http\Controllers\Event\UpdateEventController;
use App\Http\Controllers\Operations\ListOperationalPaymentsController;
use App\Http\Controllers\Product\CreateProductController;
use App\Http\Controllers\Product\DeleteProductController;
use App\Http\Controllers\Product\ImportProductsController;
use App\Http\Controllers\Product\ListProductsController;
use App\Http\Controllers\Product\SyncProductsController;
use App\Http\Controllers\Product\UpdateProductController;
use App\Http\Controllers\Profile\ShowProfileController;
use App\Http\Controllers\Profile\UpdateProfileController;
use App\Http\Controllers\Seller\AssignEventSellersController;
use App\Http\Controllers\Seller\CancelCheckoutSessionController;
use App\Http\Controllers\Seller\CancelSellerInvitationController;
use App\Http\Controllers\Seller\CreateCheckoutSessionController;
use App\Http\Controllers\Seller\CreateSellerController;
use App\Http\Controllers\Seller\CreateSellerOrderController;
use App\Http\Controllers\Seller\FindSellerCardController;
use App\Http\Controllers\Seller\InviteSellerController;
use App\Http\Controllers\Seller\InviteSellerToEventController;
use App\Http\Controllers\Seller\ListCompanyTeamController;
use App\Http\Controllers\Seller\ListEventSellersController;
use App\Http\Controllers\Seller\ListMySellerInvitationsController;
use App\Http\Controllers\Seller\ListSellerEstablishmentsController;
use App\Http\Controllers\Seller\ListSellerEventProductsController;
use App\Http\Controllers\Seller\ListSellerEventsController;
use App\Http\Controllers\Seller\ListSellerSalesController;
use App\Http\Controllers\Seller\ListSellersController;
use App\Http\Controllers\Seller\RemoveCollaboratorController;
use App\Http\Controllers\Seller\RemoveEventSellerController;
use App\Http\Controllers\Seller\RespondSellerInvitationController;
use App\Http\Controllers\Seller\ShowCheckoutSessionController;
use App\Http\Controllers\Seller\UpdateSellerController;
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
Route::post('/seller/login', SellerLoginController::class)->middleware('throttle:10,1');
Route::post('/register', RegisterUserController::class);
Route::post('/establishments/register', RegisterEstablishmentController::class)->middleware('throttle:10,1');
Route::post('/logout', LogoutController::class)->middleware(['auth:sanctum', 'impersonation.context']);
Route::get('/me', AuthenticatedUserController::class)->middleware(['auth:sanctum', 'impersonation.context']);
Route::get('/me/payments', ListClientPaymentsController::class)->middleware(['auth:sanctum', 'profile:client']);
Route::get('/me/cards', ListMyConsumptionCardsController::class)->middleware(['auth:sanctum', 'profile:client']);
Route::get('/me/tickets', ListMyEventTicketsController::class)->middleware(['auth:sanctum', 'profile:client']);
Route::get('/public/events', ListPublicEventsController::class);
Route::post('/public/events/{event}/tickets', BuyEventTicketsController::class)
    ->middleware(['auth:sanctum', 'profile:client']);
Route::post('/impersonation', StartImpersonationController::class)->middleware('auth:sanctum');
Route::delete('/impersonation', StopImpersonationController::class)->middleware(['auth:sanctum', 'impersonation.context']);
Route::get('/profile', ShowProfileController::class)->middleware(['auth:sanctum', 'impersonation.context']);
Route::get('/operations/orders', ListOperationalPaymentsController::class)
    ->middleware(['auth:sanctum', 'profile:company']);
Route::patch('/profile', UpdateProfileController::class)->middleware(['auth:sanctum', 'impersonation.context']);
Route::post('/checkout-sessions/{token}/authorize', AuthorizeCheckoutSessionController::class)
    ->middleware(['auth:sanctum', 'profile:client']);
Route::get('/checkout-sessions/{token}', ShowClientCheckoutSessionController::class)
    ->middleware(['auth:sanctum', 'profile:client']);
Route::post('/events', CreateEventController::class)->middleware(['auth:sanctum', 'profile:admin,company']);
Route::get('/events', ListEventsController::class)->middleware(['auth:sanctum', 'profile:admin,company']);
Route::get('/events/history', ListEventHistoryController::class)->middleware(['auth:sanctum', 'profile:admin,company']);
Route::get('/events/{event}/summary', ShowEventSummaryController::class)->middleware(['auth:sanctum', 'profile:admin,company', 'owns.event']);
Route::get('/events/{event}/sales-summary', ListEventSalesSummaryController::class)->middleware(['auth:sanctum', 'profile:admin,company', 'owns.event']);
Route::get('/events/{event}/ticket-summary', ListEventTicketSummaryController::class)->middleware(['auth:sanctum', 'profile:admin,company', 'owns.event']);
Route::get('/events/{event}/financial-report', ShowEventFinancialReportController::class)->middleware(['auth:sanctum', 'profile:admin,company', 'owns.event']);
Route::get('/events/{event}/card-report', ListEventCardReportController::class)->middleware(['auth:sanctum', 'profile:admin,company', 'owns.event']);
Route::get('/events/{event}', ShowEventController::class)->middleware(['auth:sanctum', 'profile:admin,company', 'owns.event']);
Route::delete('/events/{event}/products/{product}', RemoveEventProductController::class)
    ->middleware(['auth:sanctum', 'profile:admin,company', 'owns.event']);
Route::match(['put', 'patch'], '/events/{event}', UpdateEventController::class)
    ->middleware(['auth:sanctum', 'profile:admin,company', 'owns.event']);
Route::post('/events/{event}/publish', PublishEventController::class)
    ->middleware(['auth:sanctum', 'profile:admin,company', 'owns.event']);
Route::delete('/events/{event}', DeleteEventController::class)
    ->middleware(['auth:sanctum', 'profile:admin,company', 'owns.event']);
Route::get('/events/{event}/cards', ListConsumptionCardsController::class)
    ->middleware(['auth:sanctum', 'profile:admin,company', 'owns.event']);
Route::get('/cards/{card}', ShowConsumptionCardController::class)
    ->middleware(['auth:sanctum', 'profile:admin,company']);
Route::post('/cards/{card}/credits', AddCardCreditController::class)
    ->middleware(['auth:sanctum', 'profile:admin,company']);
Route::get('/cards/{card}/transactions', ListConsumptionTransactionsController::class)
    ->middleware(['auth:sanctum', 'profile:admin,company,client']);
Route::post('/cards/{card}/transactions', DebitCardConsumptionController::class)
    ->middleware(['auth:sanctum', 'profile:admin,company,seller', 'owns.card']);

Route::prefix('/products')->middleware(['auth:sanctum', 'profile:company'])->group(function (): void {
    Route::get('/', ListProductsController::class);
    Route::post('/', CreateProductController::class);
    Route::match(['put', 'patch'], '/{product}', UpdateProductController::class);
    Route::delete('/{product}', DeleteProductController::class);
    Route::post('/import', ImportProductsController::class);
    Route::post('/sync', SyncProductsController::class)->middleware('throttle:10,1');
});

Route::prefix('/companies')->middleware(['auth:sanctum', 'profile:admin'])->group(function (): void {
    Route::get('/', ListCompaniesController::class);
    Route::post('/', CreateCompanyController::class);
    Route::match(['put', 'patch'], '/{company}', UpdateCompanyController::class);
});

Route::prefix('/sellers')->middleware(['auth:sanctum', 'profile:admin'])->group(function (): void {
    Route::get('/', ListSellersController::class);
    Route::post('/', CreateSellerController::class);
    Route::match(['put', 'patch'], '/{seller}', UpdateSellerController::class);
});

Route::prefix('/seller')->middleware(['auth:sanctum', 'profile:seller'])->group(function (): void {
    Route::get('/orders', ListSellerSalesController::class);
    Route::get('/invitations', ListMySellerInvitationsController::class);
    Route::patch('/invitations/{invitation}', RespondSellerInvitationController::class);
    Route::get('/establishments', ListSellerEstablishmentsController::class);
    Route::get('/events', ListSellerEventsController::class);
    Route::get('/events/{event}/products', ListSellerEventProductsController::class);
    Route::post('/events/{event}/orders', CreateSellerOrderController::class);
    Route::post('/orders/{sellerOrder}/checkout-sessions', CreateCheckoutSessionController::class);
    Route::get('/checkout-sessions/{checkoutSession}', ShowCheckoutSessionController::class);
    Route::delete('/checkout-sessions/{checkoutSession}', CancelCheckoutSessionController::class);
    Route::get('/cards/find', FindSellerCardController::class);
});

Route::prefix('/team')->middleware(['auth:sanctum', 'profile:company'])->group(function (): void {
    Route::get('/', ListCompanyTeamController::class);
    Route::post('/invitations', InviteSellerController::class);
    Route::delete('/invitations/{invitation}', CancelSellerInvitationController::class);
    Route::delete('/collaborators/{seller}', RemoveCollaboratorController::class);
});

Route::prefix('/events/{event}/sellers')->middleware(['auth:sanctum', 'profile:company', 'owns.event'])->group(function (): void {
    Route::get('/', ListEventSellersController::class);
    Route::post('/', AssignEventSellersController::class);
    Route::post('/invite', InviteSellerToEventController::class);
    Route::delete('/{seller}', RemoveEventSellerController::class);
});

Route::prefix('/events/{event}/ticket-types')
    ->middleware(['auth:sanctum', 'profile:admin,company', 'owns.event'])
    ->scopeBindings()
    ->group(function (): void {
        Route::get('/', ListTicketTypesController::class);
        Route::post('/', CreateTicketTypeController::class);
        Route::match(['put', 'patch'], '/{ticketType}', UpdateTicketTypeController::class);
        Route::delete('/{ticketType}', DeleteTicketTypeController::class);
    });

Route::prefix('/events/{event}/ticket-types/{ticketType}/batches')
    ->middleware(['auth:sanctum', 'profile:admin,company', 'owns.event'])
    ->scopeBindings()
    ->group(function (): void {
        Route::get('/', ListTicketBatchesController::class);
        Route::post('/', CreateTicketBatchController::class);
        Route::match(['put', 'patch'], '/{batch}', UpdateTicketBatchController::class);
        Route::delete('/{batch}', DeleteTicketBatchController::class);
    });

Route::get('/user', LegacyAuthenticatedUserController::class)->middleware('auth:sanctum');

// party-hug-api health endpoint is owned by the controller; keep this marker
// so legacy bootstrap scripts do not append a second route.
Route::get('/health', HealthController::class);
