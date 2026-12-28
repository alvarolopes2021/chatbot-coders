
import { ContextWindow } from "../context-window.ts";
import type { Message } from "../types.ts";
import { estimateToken } from "./estimateToken.ts";
import { summarizeHisotry, summarizeHisotryMessages } from "./summarizeHistory.ts";

const MAX_TOKENS = 4096; // limite de tokens para o modelo  GPT-4

export default async function maybeCompress(contextWindow: ContextWindow): Promise<Message[]> {
    const currentTokenCount = estimateToken(contextWindow);
    if (currentTokenCount < MAX_TOKENS) {
        return contextWindow.getMessages();
    }
    const half = Math.floor(contextWindow.getMessages().length / 2);
    const messagesToKeep = contextWindow.getMessages().slice(half);
    const messagesToSummarize = contextWindow.getMessages().slice(0, half);

    const summary = await summarizeHisotryMessages(messagesToSummarize);
    return [
        { role: "user", content: `Resumo das conversas anteriores\n ${summary}` },
        { role: "assistant", content: "Entendido, vou continuar a partir deste ponto" },
        ...messagesToKeep
    ];
}