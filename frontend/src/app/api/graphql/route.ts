import { getBackendOrigin } from "~/lib/backend-origin";

const backendGraphqlUrl = `${getBackendOrigin()}/graphql`;

async function proxyGraphql(request: Request) {
  try {
    const body = await request.text();
    const response = await fetch(backendGraphqlUrl, {
      method: "POST",
      headers: {
        "content-type": "application/json",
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
      { errors: [{ message: "Unable to reach backend GraphQL endpoint." }] },
      { status: 502 },
    );
  }
}

export async function POST(request: Request) {
  return proxyGraphql(request);
}

export async function GET() {
  return Response.json(
    { detail: "Use POST /api/graphql for GraphQL requests." },
    { status: 405 },
  );
}
