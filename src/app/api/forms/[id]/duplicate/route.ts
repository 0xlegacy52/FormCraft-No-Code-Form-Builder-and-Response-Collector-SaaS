import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { generateSlug } from "@/lib/utils";

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const userId = await getAuthUser();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await prisma.form.findFirst({
    where: { id: params.id, userId },
    include: { fields: { orderBy: { position: "asc" } } },
  });
  if (!form) return NextResponse.json({ error: "Form not found" }, { status: 404 });

  let slug = generateSlug();
  while (await prisma.form.findUnique({ where: { slug } })) {
    slug = generateSlug();
  }

  const newForm = await prisma.form.create({
    data: {
      title: `${form.title} (Copy)`,
      description: form.description,
      slug,
      userId,
      thankYouMessage: form.thankYouMessage,
      displayMode: form.displayMode,
      theme: form.theme as object,
      fields: {
        create: form.fields.map((f) => ({
          type: f.type,
          label: f.label,
          required: f.required,
          position: f.position,
          config: f.config as object,
        })),
      },
    },
  });

  return NextResponse.json({ form: newForm }, { status: 201 });
}
