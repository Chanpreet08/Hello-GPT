"use server";

import { requireUser } from "@/features/auth/action/require-user";
import { prisma } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { revalidatePath } from "next/cache";
import { DEFAULT_MODEL } from "@/features/ai/utils/model";

export type ConversationListItem = {
    id: number;
    title: string;
    model: string;
    isPinned: boolean;
    isArchived: boolean;
    lastMessageAt: Date;
    createdAt: Date;
    updatedAt: Date;
    userId: number;
}


export async function listConversations() {
    const user = await requireUser();

    const conversations = await prisma.conversation.findMany({
        where: {
            userId: user.id, isArchived: false,
        },
        orderBy: [
            {
                isPinned: 'desc',
            },
            {
                lastMessageAt: 'desc',
            },
        ],
        select: {
            id: true,
            title: true,
            model: true,
            isPinned: true,
            isArchived: true,
            lastMessageAt: true,
            createdAt: true,
            updatedAt: true,
            userId: true,
        },
    });
    
    return conversations;
}

export async function getConversation(id: number) {
    const user = await requireUser();
    const conversation = await prisma.conversation.findUnique({
        where: { id: id, userId: user.id },
    });

    if (!conversation) {
        throw new Error('Conversation not found');
    }
    return conversation;
}

export async function createConversation(title: string = 'New Conversation') {
    const user = await requireUser();

    const conversation = await prisma.conversation.create({
        data: {
            userId: user.id,
            model: DEFAULT_MODEL,
            title: title || 'New Conversation',
            systemPrompt: 'You are a helpful assistant.',
            isPinned: false,
            isArchived: false,
        },
    });

    return conversation;
}


export async function updateConversation(id: number, data: { title?: string, isPinned?: boolean, isArchived?: boolean }) {
    const user = await requireUser();

    try {
        const conversation = await prisma.conversation.update({
            where: { id: id, userId: user.id },
            data: {
                title: (data.title !== undefined ? { set: data.title.trim()  || "New Conversation"} : {}),
                isPinned: (data.isPinned !== undefined ? { set: data.isPinned } : false),
                isArchived: (data.isArchived !== undefined ? { set: data.isArchived } : false),
            },
        });
        revalidatePath('/');
        revalidatePath(`/conversation/${id}`);
        return conversation;
    }
    catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
            throw new Error('Conversation not found');
        }
        throw error;
    }
}

export async function deleteConversation(id: number) {
    const user = await requireUser();

    try {
        await prisma.conversation.delete({
            where: {
                id: id,
                userId: user.id,
            },
        });
        revalidatePath('/');
        return { id: id, success: true };
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
            throw new Error('Conversation not found');
        }
        throw error;
    }
}

export async function branchConversationWithMessage(
    oldConversationId: number,
    tillMessageId: number
) {
    const user = await requireUser();

    const oldConversation = await prisma.conversation.findFirst({
        where: {
            userId: user.id,
            id: oldConversationId,
        },
    });

    if (!oldConversation) {
        throw new Error("Conversation not found");
    }

    const oldMessages = await prisma.message.findMany({
        where: {
            conversationId: oldConversationId,
            id: { lte: tillMessageId },
        },
        orderBy: { createdAt: "asc" },
    });

    if (oldMessages.length === 0) {
        throw new Error("Message not found in conversation");
    }

    const newConversation = await prisma.conversation.create({
        data: {
            userId: user.id,
            model: oldConversation.model,
            systemPrompt: oldConversation.systemPrompt,
            title: `Branch: ${oldConversation.title}`,
            lastMessageAt: new Date(),
        },
    });

    if (oldMessages.length > 0) {
        await prisma.message.createMany({
            data: oldMessages.map((message) => ({
                conversationId: newConversation.id,
                content: message.content,
                role: message.role,
                status: message.status,
                parts:
                    message.parts === null
                        ? Prisma.DbNull
                        : (message.parts as Prisma.InputJsonValue),
                metadata:
                    message.metadata === null
                        ? Prisma.DbNull
                        : (message.metadata as Prisma.InputJsonValue),
                createdAt: message.createdAt,
            })),
        });
    }

    revalidatePath("/");
    revalidatePath(`/c/${newConversation.id}`);
    return newConversation;
}