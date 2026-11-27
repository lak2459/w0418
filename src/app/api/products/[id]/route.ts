import { NextResponse } from "next/server";

import type {
    ResultSetHeader,
    RowDataPacket
} from "mysql2/promise";

import { query } from "@/lib/db";

import type {
    Products,
    UpdateProductsBody,
    ApiResponse
} from "@/types/products";

type ProductRow = Products & RowDataPacket;

type Context = {
    params: Promise<{ id: string }>;
};

// GET: แสดงข้อมูลสินค้าตาม ID
export async function GET(
    request: Request,
    { params }: Context
) {
    const { id } = await params;

    const products = await query<ProductRow[]>({
        query: "SELECT * FROM products WHERE id = ?",
        values: [id],
    });

    return NextResponse.json(products, {
        status: 200
    });
}

// PUT: แก้ไขข้อมูลสินค้า
export async function PUT(
    request: Request,
    { params }: Context
): Promise<NextResponse<ApiResponse>> {

    const { id } = await params;

    const {
        product_name,
        category,
        price,
        stock
    }: UpdateProductsBody = await request.json();

    // ตรวจสอบความถูกต้องของข้อมูล
    if (
        typeof product_name !== "string" ||
        !product_name.trim() ||
        product_name.length > 200 ||
        typeof category !== "string" ||
        !category.trim() ||
        category.length > 100 ||
        typeof price !== "number" ||
        !Number.isFinite(price) ||
        price < 0 ||
        price > 99999999.99 ||
        !Number.isInteger(stock) ||
        stock < 0 ||
        stock > 4294967295
    ) {
        return NextResponse.json({
            message: "error",
            status: 400
        }, { status: 400 });
    }

    const result = await query<ResultSetHeader>({
        query: `
            UPDATE products
            SET product_name = ?,
                category = ?,
                price = ?,
                stock = ?
            WHERE id = ?
        `,
        values: [
            product_name,
            category,
            price.toFixed(2),
            stock,
            id
        ],
    });

    const success = result.affectedRows > 0;

    return NextResponse.json({
        message: success ? "success" : "error",
        status: success ? 200 : 404,
        product: {
            id: Number(id),
            product_name,
            category,
            price: price.toFixed(2),
            stock
        }
    }, {
        status: success ? 200 : 404
    });
}

// DELETE: ลบสินค้าตาม ID
export async function DELETE(
    request: Request,
    { params }: Context
): Promise<NextResponse<ApiResponse>> {

    const { id } = await params;

    const result = await query<ResultSetHeader>({
        query: "DELETE FROM products WHERE id = ?",
        values: [id],
    });

    const success = result.affectedRows > 0;

    return NextResponse.json({
        message: success ? "success" : "error",
        status: success ? 200 : 404,
        product: {
            id: Number(id)
        }
    }, {
        status: success ? 200 : 404
    });
}