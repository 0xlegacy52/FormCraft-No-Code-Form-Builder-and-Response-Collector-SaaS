import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: { slug: string } }) {
  const form = await prisma.form.findUnique({
    where: { slug: params.slug },
    include: { fields: { orderBy: { position: "asc" } } },
  });

  if (!form) return NextResponse.json({ error: "Form not found" }, { status: 404 });
  if (form.status !== "active") return NextResponse.json({ error: "This form is no longer accepting responses" }, { status: 403 });

  if (form.maxResponses) {
    const count = await prisma.formResponse.count({ where: { formId: form.id } });
    if (count >= form.maxResponses) {
      return NextResponse.json({ error: "This form has reached its maximum number of responses" }, { status: 403 });
    }
  }

  if (form.closeDate && new Date() > form.closeDate) {
    return NextResponse.json({ error: "This form is closed" }, { status: 403 });
  }

  return NextResponse.json({
    form: {
      id: form.id,
      title: form.title,
      description: form.description,
      coverImage: form.coverImage,
      displayMode: form.displayMode,
      theme: form.theme,
      fields: form.fields.map((f) => ({
        id: f.id,
        type: f.type,
        label: f.label,
        required: f.required,
        position: f.position,
        config: f.config,
      })),
    },
  });
}
