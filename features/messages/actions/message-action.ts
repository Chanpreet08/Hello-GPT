"use server";

import { requireUser } from "@/features/auth/action/require-user";
import { prisma } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { MessageRole, MessageStatus } from "@/lib/generated/prisma/client";
import { revalidatePath } from "next/cache";


export type MessageListItem = {
    id: number;
    conversationId: number;
    role: MessageRole;
    status: MessageStatus;
    content: string;
    createdAt: Date;
    updatedAt: Date;
}

export async function listMessages(conversationId: number) {
    const user = await requireUser();

    const messages = await prisma.message.findMany({
        where: {
            conversationId,
            conversation: { userId: user.id },
        },
        orderBy: { createdAt: 'asc' },
        select: {
            id: true,
            conversationId: true,
            role: true,
            status: true,
            content: true,
            createdAt: true,
            updatedAt: true,
        },
    });

    return messages;
}


export async function createMessage(conversationId: number, content: string) {
    const user = await requireUser();

    const trimmedMessage = content.trim();
    if (trimmedMessage.length === 0) {
        throw new Error("Message cannot be empty");
    }

    const conversation = await prisma.conversation.findFirst({
        where: { id: conversationId, userId: user.id },
        select: { id: true },
    });

    if (!conversation) {
        throw new Error("Conversation not found");
    }

    const message = await prisma.message.create({
        data: {
            conversationId,
            role: MessageRole.USER,
            content: trimmedMessage,
            status: MessageStatus.COMPLETED,
        },
    });

    revalidatePath(`/c/${conversationId}`);

    return message;
}

export async function updateMessage(messageId: number, content: string) {
    const user = await requireUser();

    const trimmedMessage = content.trim();
    if (trimmedMessage.length === 0) {
        throw new Error("Message cannot be empty");
    }

    const existing = await prisma.message.findFirst({
        where: {
            id: messageId,
            conversation: { userId: user.id },
        },
        select: { id: true, conversationId: true },
    });

    if (!existing) {
        throw new Error("Message not found");
    }

    try {
        const message = await prisma.message.update({
            where: { id: existing.id },
            data: { content: trimmedMessage },
        });

        revalidatePath(`/c/${message.conversationId}`);
        return message;
    }
    catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
            throw new Error('Message not found');
        }
        throw error;
    }
}

export async function deleteMessage(messageId: number) {
    const user = await requireUser();

    const existing = await prisma.message.findFirst({
        where: {
            id: messageId,
            conversation: { userId: user.id },
        },
        select: { id: true, conversationId: true },
    });

    if (!existing) {
        throw new Error("Message could not be deleted");
    }

    try {
        const message = await prisma.message.delete({ where: { id: existing.id } });
        revalidatePath(`/c/${message.conversationId}`);
        return message;
    }
    catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
            throw new Error('Message could not be deleted');
        }
        throw error;
    }
}

export async function getMessageId(): Promise<number> {
    const rows = await prisma.$queryRaw<Array<{ nextval: bigint }>>`
      SELECT nextval(pg_get_serial_sequence('"Message"', 'id')) AS nextval
    `;
    return Number(rows[0].nextval);
}
