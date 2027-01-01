// Legacy clients must reauthenticate with their game account.
export function POST() {
  return Response.json(
    { error: "Sign in at /license with your Project Prime account." },
    { status: 410 },
  );
}
