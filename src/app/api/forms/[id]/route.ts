import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const userId = await getAuthUser();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await prisma.form.findFirst({
    where: { id: params.id, userId },
    include: {
      fields: { orderBy: { position: "asc" } },
      _count: { select: { responses: true } },
    },
  });

  if (!form) return NextResponse.json({ error: "Form not found" }, { status: 404 });

  return NextResponse.json({ form });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const userId = await getAuthUser();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await prisma.form.findFirst({ where: { id: params.id, userId } });
  if (!form) return NextResponse.json({ error: "Form not found" }, { status: 404 });

  const body = await req.json();
  const updated = await prisma.form.update({
    where: { id: params.id },
    data: {
      title: body.title,
      description: body.description,
      thankYouMessage: body.thankYouMessage,
      redirectUrl: body.redirectUrl,
      status: body.status,
      maxResponses: body.maxResponses,
      closeDate: body.closeDate ? new Date(body.closeDate) : undefined,
      onePerIp: body.onePerIp,
      onePerEmail: body.onePerEmail,
      displayMode: body.displayMode,
      theme: body.theme,
    },
  });

  return NextResponse.json({ form: updated });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const userId = await getAuthUser();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await prisma.form.findFirst({ where: { id: params.id, userId } });
  if (!form) return NextResponse.json({ error: "Form not found" }, { status: 404 });

  await prisma.form.delete({ where: { id: params.id } });

  return NextResponse.json({ success: true });
}
