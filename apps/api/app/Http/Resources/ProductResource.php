<?php

namespace App\Http\Resources;

use App\Enums\ProductStatus;
use App\Models\Product;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Product */
final class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $status = $this->resource->getAttribute('status');

        return [
            'id' => $this->resource->getKey(),
            'name' => $this->resource->getAttribute('name'),
            'description' => $this->resource->getAttribute('description'),
            'category' => $this->resource->getAttribute('category'),
            'category_order' => $this->resource->getAttribute('category_order'),
            'price' => $this->resource->getAttribute('price'),
            'status' => $status instanceof ProductStatus ? $status->value : (string) $status,
            'source' => $this->resource->getAttribute('source'),
            'external_id' => $this->resource->getAttribute('external_id'),
            'created_at' => $this->created_at instanceof CarbonInterface ? $this->created_at->toISOString() : null,
            'updated_at' => $this->updated_at instanceof CarbonInterface ? $this->updated_at->toISOString() : null,
        ];
    }
}
