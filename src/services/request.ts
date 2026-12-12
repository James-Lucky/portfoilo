export async function request<T>(path: string, method = "GET", data?: unknown): Promise<T> {
  const upload = data instanceof FormData;
  const response = await fetch("/api/" + path, {
    signal: AbortSignal.timeout(upload ? 90000 : 45000),
    method, cache: "no-store",
    headers: upload || !data ? {} : { "Content-Type": "application/json" },
    body: upload ? data : JSON.stringify(data),
  });
  if (response.status === 401) throw new Error("Session expired. Sign in again.");
  if (response.status === 413) throw new Error("File or article too large. Reduce its size.");
  if (response.status === 409) throw new Error("That slug is already taken. Choose a different one.");
  if (response.status >= 500) throw new Error("Server unavailable. Please try again.");
  const result: {success: boolean; data: T; error?: string} = await response.json();
  if (!response.ok || !result.success) throw new Error(result.error || "Request failed.");
  return result.data;
}

export function message(error: unknown) {
  if (error instanceof Error && error.name === "TimeoutError") return "Request timed out. Check whether it completed before retrying.";
  if (error instanceof TypeError) return "Connection failed. Check your network and try again.";
  if (error instanceof SyntaxError) return "Unexpected server response. Please try again.";
  return error instanceof Error ? error.message : "Request failed. Please try again.";
}
