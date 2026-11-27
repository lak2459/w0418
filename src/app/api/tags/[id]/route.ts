import { NextResponse } from "next/server";

import type {
    ResultSetHeader,
    RowDataPacket
} from "mysql2/promise";

import { query } from "@/lib/db";

import type {
    ApiResponse,
    UpdateTagsBody,
    Tags
} from "@/types/tags";

type TagRow = Tags & RowDataPacket;

type Context = {
    params: Promise<{ id: string }>;
};

// GET: แสดงข้อมูลตาม ID
export async function GET(
    request: Request,
    { params }: Context
) {
    const { id } = await params;

    const tags = await query<TagRow[]>({
        query: "SELECT * FROM tags WHERE id = ?",
        values: [id],
    });

    return NextResponse.json(tags, {
        status: 200
    });
}

// PUT: แก้ไขข้อมูลตาม ID
export async function PUT(
    request: Request,
    { params }: Context
): Promise<NextResponse<ApiResponse>> {

    const { id } = await params;

    const { tag_name }: UpdateTagsBody =
        await request.json();

    if (typeof tag_name !== "string" ||
        !tag_name.trim() ||
        tag_name.length > 200) {
        return NextResponse.json({
            message: "error",
            status: 400
        }, { status: 400 });
    }

    const result = await query<ResultSetHeader>({
        query: "UPDATE tags SET tag_name = ? WHERE id = ?",
        values: [tag_name, id],
    });

    const success = result.affectedRows > 0;

    return NextResponse.json({
        message: success ? "success" : "error",
        status: success ? 200 : 404,
        tag: {
            id: Number(id),
            tag_name
        }
    }, {
        status: success ? 200 : 404
    });
}

// DELETE: ลบข้อมูลตาม ID
export async function DELETE(
    request: Request,
    { params }: Context
): Promise<NextResponse<ApiResponse>> {

    const { id } = await params;

    const result = await query<ResultSetHeader>({
        query: "DELETE FROM tags WHERE id = ?",
        values: [id],
    });

    const success = result.affectedRows > 0;

    return NextResponse.json({
        message: success ? "success" : "error",
        status: success ? 200 : 404,
        tag: {
            id: Number(id)
        }
    }, {
        status: success ? 200 : 404
    });
}