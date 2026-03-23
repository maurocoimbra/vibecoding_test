type BackendMessage = {
  id: number;
  message: string;
  created_at: string;
};

function isBackendMessage(value: unknown): value is BackendMessage {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;

  return (
    typeof record.id === "string" &&
    typeof record.content === "string" &&
    typeof record.created_at === "string"
  );
}

export async function GET() {
  try {
    const response = await fetch("http://localhost:8000/api/messages", {
      cache: "no-store",
    });

    if (!response.ok) {
      return Response.json(
        { error: "Failed to fetch messages from backend." },
        { status: response.status },
      );
    }

    const data: unknown = await response.json();
    if (!Array.isArray(data) || !data.every(isBackendMessage)) {
      return Response.json(
        { error: "Backend returned invalid message format." },
        { status: 502 },
      );
    }

    return Response.json(data);
  } catch {
    return Response.json(
      { error: "Unable to reach backend messages endpoint." },
      { status: 502 },
    );
  }
}
