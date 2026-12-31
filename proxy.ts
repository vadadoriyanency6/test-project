import { NextResponse, type NextRequest } from "next/server";
import { isAdminHeader } from "@/lib/auth";

export default function proxy(request: NextRequest) {
  if (isAdminHeader(request.headers.get("authorization"))) return NextResponse.next();
  return new NextResponse("Login required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Admin"' },
  });
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
