import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

export const runtime = "nodejs";
const handlers = toNextJsHandler(auth);

/** Server-side password strength rule: 6+ chars with uppercase and lowercase. */
function validPassword(password: unknown): boolean {
  return typeof password === "string"
    && password.length >= 6
    && password.length <= 128
    && /[A-Z]/.test(password)
    && /[a-z]/.test(password);
}

export async function POST(request: Request) {
  if (request.url.includes("/sign-up/email")) {
    try {
      const raw = await request.clone().text();
      const body = JSON.parse(raw) as { password?: unknown; name?: unknown; email?: unknown };
      if (!validPassword(body.password)) {
        return Response.json(
          { message: "Password must be at least 6 characters and include one uppercase and one lowercase letter.", code: "WEAK_PASSWORD" },
          { status: 400 },
        );
      }
      if (typeof body.name !== "string" || body.name.trim().length < 2) {
        return Response.json({ message: "Please enter your name.", code: "INVALID_NAME" }, { status: 400 });
      }
      if (typeof body.email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
        return Response.json({ message: "Please enter a valid email address.", code: "INVALID_EMAIL" }, { status: 400 });
      }
    } catch (cause) {
      console.error("[PixelMart auth] sign-up parse failed", cause);
      return Response.json({ message: "Invalid registration request.", code: "INVALID_BODY" }, { status: 400 });
    }
  }
  return handlers.POST(request);
}

export const GET = handlers.GET;
