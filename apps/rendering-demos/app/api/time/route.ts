export const dynamic = 'force-dynamic';

/** Returns the server time. The CSR page calls it from the browser. */
export function GET() {
  return Response.json({ now: new Date().toISOString() });
}
