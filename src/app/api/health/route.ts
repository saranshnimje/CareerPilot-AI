import { NextResponse } from "next/server";
import { isAIConfigured, isDatabaseConfigured } from "@/lib/env";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    databaseConfigured: isDatabaseConfigured(),
    aiConfigured: isAIConfigured(),
    timestamp: new Date().toISOString(),
  });
}