<?php

use App\Http\Controllers\Event\EventImageController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::view('/api/documentation', 'swagger')->name('api.documentation');
Route::get('/openapi.yaml', fn () => response()->file(
    public_path('openapi.yaml'),
    ['Content-Type' => 'application/yaml'],
))->name('api.openapi');
Route::get('/event-images/{filename}', EventImageController::class)
    ->where('filename', '[A-Za-z0-9._-]+')
    ->name('event.image');
