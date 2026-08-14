<?php

namespace App\Actions\Product;

use App\Enums\ProductStatus;
use App\Models\Product;
use Illuminate\Support\Facades\Http;
use RuntimeException;

final class SyncProductsAction
{
    public function execute(string $url, string $source, ?string $token, int $companyId): array
    {
        $request = Http::acceptJson()->timeout(20)->retry(2, 200);
        if ($token) {
            $request = $request->withToken($token);
        }
        $response = $request->get($url);
        if (! $response->successful()) {
            throw new RuntimeException("O PDV respondeu com HTTP {$response->status()}.");
        }
        $json = $response->json();
        $rows = is_array($json) ? ($json['data'] ?? $json['products'] ?? $json) : null;
        if (! is_array($rows)) {
            throw new RuntimeException('A resposta do PDV não contém uma lista de produtos.');
        }
        $created = $updated = 0;
        $errors = [];
        foreach (array_values($rows) as $index => $row) {
            $id = is_array($row) ? ($row['id'] ?? $row['external_id'] ?? $row['sku'] ?? null) : null;
            $name = is_array($row) ? trim((string) ($row['name'] ?? $row['nome'] ?? '')) : '';
            $price = is_array($row) ? ($row['price'] ?? $row['preco'] ?? null) : null;
            if ($id === null || $name === '' || ! is_numeric($price) || (float) $price < 0) {
                $errors[] = ['line' => $index + 1, 'message' => 'Produto sem id, nome ou preço válido.'];

                continue;
            }
            $product = Product::query()->firstOrNew(['company_id' => $companyId, 'source' => $source, 'external_id' => (string) $id]);
            $wasNew = ! $product->exists;
            $active = $row['active'] ?? $row['ativo'] ?? true;
            $product->fill(['name' => $name, 'description' => $row['description'] ?? $row['descricao'] ?? null,
                'price' => (string) $price, 'status' => $active ? ProductStatus::Active : ProductStatus::Inactive]);
            $product->save();
            $wasNew ? $created++ : $updated++;
        }

        return compact('created', 'updated', 'errors');
    }
}
