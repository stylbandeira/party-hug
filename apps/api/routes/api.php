<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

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
