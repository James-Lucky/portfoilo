// Retired demo endpoint. Never issue a session here.
export function POST() {
  return new Response(null, { status: 404 });
}
