"use server";

import { auth } from "@clerk/nextjs/server";
import { onBoard } from "@/features/auth/action/onboard";
import { prisma } from "@/lib/db";

/**
 * Ensures the Clerk session user exists in our DB.
 * Layouts and pages can render in parallel in the App Router, so we upsert
 * here instead of relying on layout `onBoard()` finishing first.
 */
export async function requireUser() {
    const { userId } = await auth.protect();

    const existing = await prisma.user.findUnique({
        where: {
            clerkId: userId,
        },
    });

    if (existing) {
        return existing;
    }

    return onBoard();
}
