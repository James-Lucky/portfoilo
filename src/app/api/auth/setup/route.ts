// Account creation is disabled. Only the existing Atlas owner can sign in.
export function POST() {
  return new Response(null, { status: 404 });
}
