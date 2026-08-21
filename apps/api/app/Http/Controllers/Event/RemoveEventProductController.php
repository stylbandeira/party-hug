<?php

namespace App\Http\Controllers\Event;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Product;
use Illuminate\Http\Response;

final class RemoveEventProductController extends Controller
{
    public function __invoke(Event $event, Product $product): Response
    {
        abort_if($event->starts_at <= now(), 409, 'Produtos não podem ser removidos após o início do evento.');
        $event->products()->detach($product->getKey());

        return response()->noContent();
    }
}
