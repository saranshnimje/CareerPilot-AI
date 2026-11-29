import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    name: "CareerPilot AI Backend",
    version: "1.0.0",
    description: "API server for CareerPilot AI",
    endpoints: {
      health: "/api/health",
      auth: "/api/auth/*",
      profile: "/api/profile",
    },
  });
}