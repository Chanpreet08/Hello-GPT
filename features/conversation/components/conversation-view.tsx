"use client";

import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useQueryClient } from '@tanstack/react-query';
import { DefaultChatTransport, type UIMessage } from 'ai';
import { useChat } from "@ai-sdk/react"
import React, { useMemo } from 'react'
import { useBranchConversation, useConversations } from '../hooks/use-conversation';
import { queryKeys } from '../libs/query-keys';
import { toast } from 'sonner';
import { ChatEmpty } from '@/features/conversation/components/chat-empty';
import { ChatMessages } from '@/features/conversation/components/chat-messages';
import { ChatComposer } from '@/features/conversation/components/chat-composer';

type ConversationViewProps = {
    conversationId: string;
    initialMessages: UIMessage[];
};

/**
 * Main chat view — header, message list (or empty state), and composer with streaming.
 */
export const ConversationView = ({ conversationId, initialMessages }: ConversationViewProps) => {

    const queryClient = useQueryClient();
    const { data: conversations } = useConversations();

    const transport = useMemo(() => new DefaultChatTransport({
        api: "/api/chat",
        prepareSendMessagesRequest: ({ id, messages }) => {
            const message =
                [...messages].reverse().find((item) => item.role === "user") ??
                messages.at(-1);

            return {
                body: {
                    conversationId: parseInt(id),
                    message,
                },
            };
        },
    }), []);

    const { messages, sendMessage, status, error, regenerate, clearError } = useChat({
        id: conversationId,
        messages: initialMessages,
        transport,
        onFinish: () => {
            void queryClient.invalidateQueries({
                queryKey: queryKeys.conversations.all,
            });
        },
        onError: (error) => {
            toast.error(error.message);
        },
    })
    const title =
    conversations?.find((item) => item.id === Number(conversationId))?.title ?? "Chat";
    const isSending = status === "submitted" || status === "streaming";
    const branchConversation = useBranchConversation(Number(conversationId));

    return (
        <div className="flex h-full min-h-0 flex-1 flex-col">
            <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3">
                <SidebarTrigger />
                <Separator orientation="vertical" className="mx-1 h-4" />
                <h1 className="truncate text-sm font-medium">{title}</h1>
            </header>

            {messages.length === 0 ? (
                <ChatEmpty />
            ) : (
                <ChatMessages
                    messages={messages}
                    status={status}
                    error={error}
                    onRetry={() => {
                        clearError();
                        void regenerate();
                    }}
                    onBranch={(messageId) => {
                        branchConversation.mutate(messageId);
                    }}
                    isBranching={branchConversation.isPending}
                />
            )}

            <ChatComposer
                onSend={(text: string) => {
                    void sendMessage({ text });
                }}
                isSending={isSending}
                autoFocus
            />
        </div>
    )
}