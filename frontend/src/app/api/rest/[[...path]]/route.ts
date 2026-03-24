import { getBackendOrigin } from "~/lib/backend-origin";

async function proxyRest(request: Request, pathSegments: string[]) {
  const backendBase = getBackendOrigin();
  const subpath = pathSegments.join("/");
  const target = new URL(
    subpath ? `${backendBase}/api/${subpath}` : `${backendBase}/api/`,
  );
  const src = new URL(request.url);
  target.search = src.search;

  try {
    const body =
      request.method === "GET" || request.method === "HEAD"
        ? undefined
        : await request.text();

    const contentType = request.headers.get("content-type");
    const response = await fetch(target, {
      method: request.method,
      headers: {
        ...(contentType ? { "content-type": contentType } : {}),
      },
      body,
      cache: "no-store",
    });

    const responseText = await response.text();
    return new Response(responseText, {
      status: response.status,
      headers: {
        "content-type":
          response.headers.get("content-type") ?? "application/json",
      },
    });
  } catch {
    return Response.json(
      { detail: "Unable to reach backend REST API." },
      { status: 502 },
    );
  }
}

type RouteCtx = { params: Promise<{ path?: string[] }> };

export async function GET(request: Request, ctx: RouteCtx) {
  const { path = [] } = await ctx.params;
  return proxyRest(request, path);
}

export async function POST(request: Request, ctx: RouteCtx) {
  const { path = [] } = await ctx.params;
  return proxyRest(request, path);
}

export async function PATCH(request: Request, ctx: RouteCtx) {
  const { path = [] } = await ctx.params;
  return proxyRest(request, path);
}

export async function PUT(request: Request, ctx: RouteCtx) {
  const { path = [] } = await ctx.params;
  return proxyRest(request, path);
}

export async function DELETE(request: Request, ctx: RouteCtx) {
  const { path = [] } = await ctx.params;
  return proxyRest(request, path);
}
