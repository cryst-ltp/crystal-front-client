import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { slug, path } = body as { slug?: string; path?: string };

    const target = path ?? (slug ? `/${slug}` : null);

    if (!target) {
      return NextResponse.json({ error: "slug or path is required" }, { status: 400 });
    }

    revalidatePath(target);

    return NextResponse.json({ revalidated: true, path: target });
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
