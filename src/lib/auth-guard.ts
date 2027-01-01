import { headers } from "next/headers";
import { auth, type AuthSession } from "@/lib/auth";
import { HttpError } from "@/lib/api-response";

export async function getServerSession(
  request?: Request
): Promise<AuthSession | null> {
  const reqHeaders = request ? request.headers : await headers();
  return auth.api.getSession({ headers: reqHeaders });
}

export async function requireAdmin(request?: Request): Promise<AuthSession> {
  const session = await getServerSession(request);

  if (!session) {
    throw new HttpError(401, "Unauthorized. Please sign in.");
  }

  const role = (session.user as { role?: string | null }).role;
  if (role !== "admin") {
    throw new HttpError(403, "Forbidden. Admin access required.");
  }

  return session;
}
