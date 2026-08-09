import { auth } from "@clerk/nextjs/server";
import { branchConversationWithMessage } from "@/features/conversation/actions/conversation-action";

export async function POST(request: Request) {
  try {
    await auth.protect();

    const { messageId, conversationId }: { messageId: number; conversationId: number } =
      await request.json();

    if (!conversationId || !messageId) {
      return new Response("Missing conversationId or messageId", { status: 400 });
    }

    const newConversation = await branchConversationWithMessage(
      conversationId,
      messageId
    );

    return Response.json({ conversationId: newConversation.id });
  } catch (error) {
    if (error instanceof Error) {
      return new Response(error.message, { status: 400 });
    }
    return new Response("Internal Server Error", { status: 500 });
  }
}
