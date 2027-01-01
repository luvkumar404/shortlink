"use server";

import { randomBytes } from "node:crypto";
import { auth } from "@clerk/nextjs/server";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { validCode } from "@/lib/code";

export async function createLink(form: FormData) {
  const { userId } = await auth();
  if (!userId) return "Sign in to create a link.";

  const raw = String(form.get("url") ?? "").trim();
  const alias = String(form.get("alias") ?? "").trim();
  if (!/^https?:\/\/[^/\\\s]/i.test(raw) || !URL.canParse(raw) || raw.length > 8192)
    return "Enter a valid URL starting with http:// or https://.";
  const url = new URL(raw).href;
  if (alias && !validCode(alias))
    return "Choose an available alias with 1–48 letters, numbers, hyphens or underscores.";

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = alias || randomBytes(6).toString("base64url");
    if (!validCode(code)) continue;
    try {
      await db.link.create({ data: { ownerId: userId, url, code } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        if (alias) return "That alias is taken. Try another one.";
        continue;
      }
      throw error;
    }
    revalidatePath("/dashboard");
    return null;
  }
  return "Couldn't allocate a code. Please try again.";
}

export async function deleteLink(id: string) {
  const { userId } = await auth();
  if (!userId || typeof id !== "string") return "Sign in to delete a link.";
  const { count } = await db.link.deleteMany({ where: { id, ownerId: userId } });
  revalidatePath("/dashboard");
  return count ? null : "Link unavailable.";
}
