<?php

namespace App\Http\Controllers\System;

use App\Http\Controllers\Controller;
use App\Http\Resources\HealthResource;

final class HealthController extends Controller
{
    public function __invoke(): HealthResource
    {
        return new HealthResource((object) [
            'service' => 'party-hug-api',
            'status' => 'ok',
            'timestamp' => now()->toIso8601String(),
        ]);
    }
}
