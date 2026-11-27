export interface Tags {
    id: number;
    tag_name: string;
}

export type CreateTagsBody = Omit<Tags, "id">;

export type UpdateTagsBody = CreateTagsBody;

export interface DeleteTagsBody {
    id: number;
}

export interface ApiResponse {
    message: "success" | "error";
    status: number;
    tag?: Partial<Tags>;
}       