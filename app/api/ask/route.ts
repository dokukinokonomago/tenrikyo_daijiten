import { NextResponse } from "next/server";
import { z } from "zod";
import { persistAnswerAuditLog } from "@/lib/audit-log";
import { answerQuestionDetailed } from "@/lib/rag";

const requestSchema = z.object({
  question: z.string().min(1).max(1000),
  mode: z.enum(["believer", "non_believer", "church_staff"]),
  concernCategoryId: z.string().min(1).max(100).optional(),
  sourceGuideId: z.string().min(1).max(100).optional(),
  dateGuideId: z.string().min(1).max(100).optional(),
  locationFilterTerms: z.array(z.string().min(1).max(100)).max(5).optional()
});

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = requestSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      {
        answer: "質問の形式を確認してください。",
        citations: [],
        relatedTerms: [],
        status: "error",
        safetyFlags: [],
        mode: "believer"
      },
      { status: 400 }
    );
  }

  const result = await answerQuestionDetailed(parsed.data.question, parsed.data.mode, {
    concernCategoryId: parsed.data.concernCategoryId,
    sourceGuideId: parsed.data.sourceGuideId,
    dateGuideId: parsed.data.dateGuideId,
    locationFilterTerms: parsed.data.locationFilterTerms
  });
  void persistAnswerAuditLog(result.auditLog).catch((error) => {
    console.error("Failed to persist answer audit log", error);
  });

  return NextResponse.json(result.response);
}
