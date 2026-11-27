import { NextResponse } from "next/server";

import type {
    ResultSetHeader,
    RowDataPacket
} from "mysql2/promise";

import { query } from "@/lib/db";

import type {
    Products,
    CreateProductsBody,
    ApiResponse
} from "@/types/products";

type ProductRow = Products & RowDataPacket;

// GET: แสดงข้อมูลสินค้าทั้งหมด
export async function GET() {
    const products = await query<ProductRow[]>({
        query: "SELECT * FROM products",
    });

    return NextResponse.json(products, {
        status: 200
    });
}

// POST: เพิ่มสินค้าใหม่
export async function POST(
    request: Request
): Promise<NextResponse<ApiResponse>> {

    const {
        product_name,
        category,
        price,
        stock
    }: CreateProductsBody = await request.json();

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

    // เพิ่มข้อมูลลงใน MySQL
    const result = await query<ResultSetHeader>({
        query: `
            INSERT INTO products
            (product_name, category, price, stock)
            VALUES (?, ?, ?, ?)
        `,
        values: [
            product_name,
            category,
            price.toFixed(2),
            stock
        ],
    });

    const success = result.affectedRows > 0;

    return NextResponse.json({
        message: success ? "success" : "error",
        status: success ? 201 : 400,
        product: {
            id: result.insertId,
            product_name,
            category,
            price: price.toFixed(2),
            stock
        }
    }, {
        status: success ? 201 : 400
    });
}