<?php

use App\Http\Controllers\Auth\AuthenticatedUserController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\LogoutController;
use App\Http\Controllers\Auth\RegisterUserController;
use App\Http\Controllers\Event\CreateEventController;
use App\Http\Controllers\Event\ListEventsController;
use App\Http\Controllers\Event\ShowEventController;
use App\Http\Controllers\Event\UpdateEventController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/login', LoginController::class);
Route::post('/register', RegisterUserController::class);
Route::post('/logout', LogoutController::class)->middleware('auth:sanctum');
Route::get('/me', AuthenticatedUserController::class)->middleware('auth:sanctum');
Route::post('/events', CreateEventController::class)->middleware(['auth:sanctum', 'profile:admin']);
Route::get('/events', ListEventsController::class)->middleware(['auth:sanctum', 'profile:admin']);
Route::get('/events/{event}', ShowEventController::class)->middleware(['auth:sanctum', 'profile:admin']);
Route::match(['put', 'patch'], '/events/{event}', UpdateEventController::class)
    ->middleware(['auth:sanctum', 'profile:admin']);

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/health', function () {
    return response()->json([
        'service' => 'party-hug-api',
        'status' => 'ok',
        'timestamp' => now()->toIso8601String(),
    ]);
});
