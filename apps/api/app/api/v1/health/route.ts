import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(
    {
      service: "hop-api",
      status: "ok",
      timestamp: new Date().toISOString(),
      database: "not_checked",
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
