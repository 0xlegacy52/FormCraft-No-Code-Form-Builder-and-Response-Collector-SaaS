import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const userId = await getAuthUser();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await prisma.form.findFirst({
    where: { id: params.id, userId },
    include: { fields: { orderBy: { position: "asc" } } },
  });
  if (!form) return NextResponse.json({ error: "Form not found" }, { status: 404 });

  const responses = await prisma.formResponse.findMany({
    where: { formId: params.id },
    include: { values: true },
    orderBy: { submittedAt: "desc" },
  });

  return NextResponse.json({ form, responses });
}
