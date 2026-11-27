import { NextResponse } from "next/server";

import type {
    ResultSetHeader,
    RowDataPacket
} from "mysql2/promise";

import { query } from "@/lib/db";

import type {
    ApiResponse,
    CreateTagsBody,
    Tags
} from "@/types/tags";

type TagRow = Tags & RowDataPacket;

// GET: แสดงข้อมูลทั้งหมด
export async function GET() {
    const tags = await query<TagRow[]>({
        query: "SELECT * FROM tags",
    });

    return NextResponse.json(tags, {
        status: 200
    });
}

// POST: เพิ่มข้อมูลใหม่
export async function POST(
    request: Request
): Promise<NextResponse<ApiResponse>> {

    const { tag_name }: CreateTagsBody =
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
        query: "INSERT INTO tags (tag_name) VALUES (?)",
        values: [tag_name],
    });

    const success = result.affectedRows > 0;

    return NextResponse.json({
        message: success ? "success" : "error",
        status: success ? 201 : 400,
        tag: {
            id: result.insertId,
            tag_name
        }
    }, {
        status: success ? 201 : 400
    });
}   