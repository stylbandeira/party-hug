<?php

namespace App\Actions\Product;

use App\Enums\ProductStatus;
use App\Models\Product;
use Illuminate\Http\UploadedFile;

final class ImportProductsAction
{
    public function execute(UploadedFile $file, int $companyId): array
    {
        $handle = fopen($file->getRealPath(), 'r');
        if ($handle === false) {
            return ['created' => 0, 'updated' => 0, 'errors' => [['line' => 1, 'message' => 'Não foi possível ler o arquivo.']]];
        }
        $first = fgets($handle);
        if ($first === false) {
            fclose($handle);

            return ['created' => 0, 'updated' => 0, 'errors' => [['line' => 1, 'message' => 'Arquivo vazio.']]];
        }
        $delimiter = substr_count($first, ';') > substr_count($first, ',') ? ';' : ',';
        rewind($handle);
        $headers = array_map(fn ($value) => mb_strtolower(trim((string) $value)), fgetcsv($handle, 0, $delimiter) ?: []);
        $aliases = ['nome' => 'name', 'descricao' => 'description', 'descrição' => 'description', 'preco' => 'price', 'preço' => 'price', 'status' => 'status'];
        $headers = array_map(fn ($header) => $aliases[$header] ?? $header, $headers);
        $created = $updated = 0;
        $errors = [];
        $line = 1;
        while (($values = fgetcsv($handle, 0, $delimiter)) !== false) {
            $line++;
            if (count(array_filter($values, fn ($v) => trim((string) $v) !== '')) === 0) {
                continue;
            }
            $row = array_combine($headers, array_pad($values, count($headers), ''));
            $name = trim((string) ($row['name'] ?? ''));
            $price = str_replace(',', '.', trim((string) ($row['price'] ?? '')));
            if ($name === '' || ! is_numeric($price) || (float) $price < 0) {
                $errors[] = ['line' => $line, 'message' => 'Nome e preço válido são obrigatórios.'];

                continue;
            }
            $product = Product::query()->firstOrNew(['company_id' => $companyId, 'name' => $name]);
            $wasNew = ! $product->exists;
            $status = mb_strtolower(trim((string) ($row['status'] ?? 'active')));
            $product->fill(['description' => trim((string) ($row['description'] ?? '')) ?: null, 'price' => $price,
                'status' => in_array($status, ['inactive', 'inativo'], true) ? ProductStatus::Inactive : ProductStatus::Active,
                'source' => 'csv']);
            $product->save();
            $wasNew ? $created++ : $updated++;
        }
        fclose($handle);

        return compact('created', 'updated', 'errors');
    }
}
