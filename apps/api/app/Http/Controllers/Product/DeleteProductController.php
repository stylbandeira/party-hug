<?php

namespace App\Http\Controllers\Product;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Response;

final class DeleteProductController extends Controller
{
    public function __invoke(Product $product): Response
    {
        abort_unless((int) $product->company_id === (int) request()->user()->getAuthIdentifier(), 404);
        abort_if($product->eventProducts()->whereHas('event', fn ($query) => $query->where('starts_at', '<=', now())->where('ends_at', '>=', now()))->exists(), 409, 'Produto vinculado a evento em andamento não pode ser excluído.');
        $product->delete();

        return response()->noContent();
    }
}
