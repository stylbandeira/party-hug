export type ProductStatus = "active" | "inactive";
export type Product = { id: number; name: string; description: string | null; category: string | null; category_order: number; price: string; status: ProductStatus; source: string; external_id: string | null };
export type ProductImportResult = { created: number; updated: number; errors: Array<{ line: number; message: string }> };
