import { clerkConfigured } from "@/lib/clerk";
import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export default clerkConfigured
  ? clerkMiddleware()
  : function proxy() { return NextResponse.next(); };

export const config = { matcher: ["/", "/dashboard", "/__clerk/:path*"] };
