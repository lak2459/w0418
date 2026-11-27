export interface Products {
    id: number;
    product_name: string;
    category: string;
    price: string;
    stock: number;
}

export interface CreateProductsBody {
    product_name: string;
    category: string;
    price: number;
    stock: number;
}

export type UpdateProductsBody = CreateProductsBody;

export interface DeleteProductsBody {
    id: number;
}

export interface ApiResponse {
    message: "success" | "error";
    status: number;
    product?: Partial<Products>;
}