import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const userId = await getAuthUser();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await prisma.form.findFirst({ where: { id: params.id, userId } });
  if (!form) return NextResponse.json({ error: "Form not found" }, { status: 404 });

  try {
    const { fields } = await req.json();

    const existingFields = await prisma.formField.findMany({
      where: { formId: params.id },
      select: { id: true },
    });
    const existingIds = new Set(existingFields.map((f) => f.id));
    const incomingIds = new Set(fields.map((f: { id: string }) => f.id));

    const toDelete = [...existingIds].filter((id) => !incomingIds.has(id));

    const hasResponseValues = toDelete.length > 0
      ? await prisma.responseValue.count({
          where: { fieldId: { in: toDelete } },
        })
      : 0;

    await prisma.$transaction(async (tx) => {
      if (toDelete.length > 0 && hasResponseValues === 0) {
        await tx.formField.deleteMany({
          where: { id: { in: toDelete }, formId: params.id },
        });
      }

      for (const field of fields) {
        if (existingIds.has(field.id)) {
          await tx.formField.update({
            where: { id: field.id },
            data: {
              type: field.type,
              label: field.label,
              required: field.required || false,
              position: field.position,
              config: field.config || {},
            },
          });
        } else {
          await tx.formField.create({
            data: {
              id: field.id,
              formId: params.id,
              type: field.type,
              label: field.label,
              required: field.required || false,
              position: field.position,
              config: field.config || {},
            },
          });
        }
      }
    });

    const updated = await prisma.formField.findMany({
      where: { formId: params.id },
      orderBy: { position: "asc" },
    });

    return NextResponse.json({ fields: updated });
  } catch (e) {
    console.error("Field save error:", e);
    return NextResponse.json({ error: "Failed to save fields" }, { status: 500 });
  }
}
