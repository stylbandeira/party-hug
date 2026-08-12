<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::view('/api/documentation', 'swagger')->name('api.documentation');
Route::get('/openapi.yaml', fn () => response()->file(
    public_path('openapi.yaml'),
    ['Content-Type' => 'application/yaml'],
))->name('api.openapi');
