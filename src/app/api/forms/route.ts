import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { generateSlug } from "@/lib/utils";
import { z } from "zod";

const createFormSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
});

export async function GET() {
  const userId = await getAuthUser();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const forms = await prisma.form.findMany({
    where: { userId },
    include: { _count: { select: { responses: true } } },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ forms });
}

export async function POST(req: NextRequest) {
  const userId = await getAuthUser();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const data = createFormSchema.parse(body);

    let slug = generateSlug();
    while (await prisma.form.findUnique({ where: { slug } })) {
      slug = generateSlug();
    }

    const form = await prisma.form.create({
      data: {
        title: data.title,
        description: data.description || null,
        slug,
        userId,
      },
    });

    return NextResponse.json({ form }, { status: 201 });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
