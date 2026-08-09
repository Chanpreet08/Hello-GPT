"use server";

import { requireUser } from "@/features/auth/action/require-user";
import { DEFAULT_MODEL } from "@/features/ai/utils/model";
import { prisma } from "@/lib/db";

export async function startNewChat() {
    const user = await requireUser();

    const conversation = await prisma.conversation.create({
        data: {
            userId: user.id,
            model: DEFAULT_MODEL,
            title: "New Chat",
        },
    });

    return conversation.id;
}