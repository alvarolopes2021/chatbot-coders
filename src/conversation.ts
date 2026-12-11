import type { Message } from "./types.ts";

export class Conversation {
    private history: Message[] = [];

    addUserMessage(content: string) {
        this.history.push({ role: "user", content: content });
    }

    addAssistantMessage(content: string) {
        this.history.push({ role: "assistant", content: content })
    }

    getMessages() {
        return this.history;
    }
}