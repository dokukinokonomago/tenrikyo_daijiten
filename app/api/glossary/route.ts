import { NextResponse } from "next/server";
import { glossaryTerms } from "@/lib/sample-data";

export async function GET() {
  return NextResponse.json({ terms: glossaryTerms });
}
