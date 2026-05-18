import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const form = await prisma.form.findUnique({
      where: { slug: params.slug },
      include: { fields: { orderBy: { position: "asc" } } },
    });

    if (!form) return NextResponse.json({ error: "Form not found" }, { status: 404 });
    if (form.status !== "active") return NextResponse.json({ error: "Form is not accepting responses" }, { status: 403 });

    if (form.closeDate && new Date() > form.closeDate) {
      return NextResponse.json({ error: "This form is closed" }, { status: 403 });
    }

    if (form.maxResponses) {
      const count = await prisma.formResponse.count({ where: { formId: form.id } });
      if (count >= form.maxResponses) {
        return NextResponse.json({ error: "Max responses reached" }, { status: 403 });
      }
    }

    const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
    const userAgent = req.headers.get("user-agent") || "";

    if (form.onePerIp) {
      const existing = await prisma.formResponse.findFirst({
        where: { formId: form.id, ipAddress: ip },
      });
      if (existing) {
        return NextResponse.json({ error: "You have already submitted a response" }, { status: 403 });
      }
    }

    const body = await req.json();
    const { values, duration } = body;

    if (!values || typeof values !== "object") {
      return NextResponse.json({ error: "Invalid submission data" }, { status: 400 });
    }

    const fieldMap = new Map(form.fields.map((f) => [f.id, f]));
    const validFieldIds = new Set(form.fields.map((f) => f.id));

    const inputFields = form.fields.filter(
      (f) => !["section", "statement"].includes(f.type)
    );

    for (const field of inputFields) {
      if (field.required) {
        const val = values[field.id];
        if (val === undefined || val === null || val === "") {
          return NextResponse.json(
            { error: `"${field.label}" is required` },
            { status: 400 }
          );
        }
      }
    }

    const filteredValues: Record<string, string> = {};
    for (const [fieldId, value] of Object.entries(values as Record<string, string>)) {
      if (validFieldIds.has(fieldId)) {
        filteredValues[fieldId] = typeof value === "string" ? value : JSON.stringify(value);
      }
    }

    const response = await prisma.formResponse.create({
      data: {
        formId: form.id,
        ipAddress: ip,
        userAgent,
        duration: duration || null,
        values: {
          create: Object.entries(filteredValues).map(([fieldId, value]) => ({
            fieldId,
            value,
          })),
        },
      },
    });

    return NextResponse.json({
      success: true,
      responseId: response.id,
      thankYouMessage: form.thankYouMessage,
      redirectUrl: form.redirectUrl,
    });
  } catch (e) {
    console.error("Submission error:", e);
    return NextResponse.json({ error: "Failed to submit response" }, { status: 500 });
  }
}
