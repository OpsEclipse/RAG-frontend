import { NextRequest, NextResponse } from "next/server";

function getApiBaseUrl() {
  const base = process.env.NEXT_PUBLIC_RAG_API_BASE_URL ?? "";
  return base.endsWith("/") ? base.slice(0, -1) : base;
}

type RouteContext = {
  params: Promise<{ jobId: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  const apiBaseUrl = getApiBaseUrl();

  let jobId: string;
  try {
    const params = await context.params;
    jobId = params.jobId;
  } catch (e) {
    return NextResponse.json(
      { message: "Failed to parse route params" },
      { status: 400 }
    );
  }

  if (!apiBaseUrl) {
    return NextResponse.json(
      { message: "Missing NEXT_PUBLIC_RAG_API_BASE_URL" },
      { status: 500 }
    );
  }

  if (!jobId) {
    return NextResponse.json(
      { message: "Job ID is required" },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(`${apiBaseUrl}/v1/ingest/${jobId}`, {
      method: "GET",
    });

    if (!response.ok) {
      const text = await response.text();
      try {
        const errorData = JSON.parse(text);
        return NextResponse.json(errorData, { status: response.status });
      } catch {
        return NextResponse.json(
          { message: text || "Backend request failed" },
          { status: response.status }
        );
      }
    }

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Job status proxy error:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Proxy request failed" },
      { status: 500 }
    );
  }
}
