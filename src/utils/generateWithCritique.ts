import { openai } from "../clients/openai.ts"
import { Conversation } from "../conversation.ts";
import { ContextWindow } from "../context-window.ts";
import { withRetry } from "./withRetry.ts";

export async function generateWithCritiqueConversation(system: string, contextWindow: ContextWindow): Promise<string> {
    // step 1: generate initial response
    const draft = await withRetry(async () => {
        const response = await openai.chat.completions.create({
            model: 'nvidia/nemotron-3-ultra-550b-a55b:free',
            messages: [
                { role: "system", content: system },
                ...contextWindow.getMessages()
            ]
        })
        return response.choices[0].message.content ?? "";
    }, 2, 1);

    // step 2: geenrate critique
    const critique = await withRetry(async () => {
        const response = await openai.chat.completions.create({
            model: 'nvidia/nemotron-3-ultra-550b-a55b:free',
            messages: [
                { role: "system", content: "Identifique em 1 frase pontos de melhoria na repsosta. Se estiver boa, diga 'approved', se não siga o que pode/deve ser melhorado" },
                { role: "user", content: draft },
            ]
        })
        return response.choices[0].message.content ?? "";
    }, 2, 1);

    return await withRetry(async () => {
        const response = await openai.chat.completions.create({
            model: 'nvidia/nemotron-3-ultra-550b-a55b:free',
            messages: [
                {
                    role: "system", content: "Reescreva a resposta anterior considerando as críticas e/ou melhorias recebidas"
                },
                { role: "user", content: `Resposta anterior: ${draft}\n\nCrítica ${critique}` },
            ]
        })
        return response.choices[0].message.content ?? "";
    }, 2, 1);
}

export async function generateWithCritique(system: string, prompt: string): Promise<string> {
    // step 1: generate initial response
    const draft = await withRetry(async () => {
        const response = await openai.chat.completions.create({
            model: 'nvidia/nemotron-3-ultra-550b-a55b:free',
            messages: [
                { role: "system", content: system },
                { role: "user", content: prompt },
            ]
        })
        return response.choices[0].message.content ?? "";
    }, 2, 1);

    // step 2: geenrate critique
    const critique = await withRetry(async () => {
        const response = await openai.chat.completions.create({
            model: 'nvidia/nemotron-3-ultra-550b-a55b:free',
            messages: [
                { role: "system", content: "Identifique em 1 frase pontos de melhoria na repsosta. Se estiver boa, diga 'approved', se não siga o que pode/deve ser melhorado" },
                { role: "user", content: draft },
            ]
        })
        return response.choices[0].message.content ?? "";
    }, 2, 1);

    return await withRetry(async () => {
        const response = await openai.chat.completions.create({
            model: 'nvidia/nemotron-3-ultra-550b-a55b:free',
            messages: [
                {
                    role: "system", content: "Reescreva a resposta anterior considerando as críticas e/ou melhorias recebidas"
                },
                { role: "user", content: `Resposta anterior: ${draft}\n\nCrítica ${critique}` },
            ]
        })
        return response.choices[0].message.content ?? "";
    }, 2, 1);
}
