import { getConversation } from '@/features/conversation/actions/conversation-action'
import { notFound } from 'next/navigation'
import { loadChatMessages } from '@/features/ai/actions/chat-store'
import { ConversationView } from '@/features/conversation/components/conversation-view'

type ConversationPageProps = {
    params: Promise<{ id: string }>
}

const page = async ({ params }: ConversationPageProps) => {
    const { id } = await params;

    const conversationId = Number(id);
    if (!Number.isFinite(conversationId)) {
        notFound();
    }

    try {
        await getConversation(conversationId);
    } catch (error) {
        // Only treat missing conversations as 404 — auth/DB errors should surface.
        if (error instanceof Error && error.message === "Conversation not found") {
            notFound();
        }
        throw error;
    }

    const initialMessages = await loadChatMessages(conversationId);
    return (
        <ConversationView
          key={id}
          conversationId={id}
          initialMessages={initialMessages}
        />
      )
}

export default page;