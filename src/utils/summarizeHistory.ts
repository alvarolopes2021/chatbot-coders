import { openai } from "./../clients/openai.ts";
import { ContextWindow } from "../context-window.ts";
import type { Message } from "../types.ts";

import { generateWithCritique, generateWithCritiqueConversation } from "./generateWithCritique.ts";

export async function summarizeHisotry(contextWindow: ContextWindow): Promise<string> {
    const systemPromt = `
        Você é um assistente especializado em resumir conversas. 
        Analise o histórico de mesagens e forneça um reusmo conciso, detancando os principais tópicos discutidos, perguntas feitas e respostas fornecidas. 
        Mantenha o reusmo em linguagem acessível e clara .
        Limite o reusmo à um único paragrafo, evitando detalhes excessivos, mas garantindo que os pontos principais sejam capturados 
    `;
    const response = await openai.chat.completions.create({
        model: 'nvidia/nemotron-3-ultra-550b-a55b:free',
        messages: [
            { role: "system", content: systemPromt },
            ...contextWindow.getMessages(),
        ]
    })
    return response.choices[0].message.content ?? "";
}

export async function summarizeHisotryMessages(messages: Message[]): Promise<string> {
    const systemPromt = `
        Você é um assistente especializado em resumir conversas. 
        Analise o histórico de mesagens e forneça um reusmo conciso, detancando os principais tópicos discutidos, perguntas feitas e respostas fornecidas. 
        Mantenha o reusmo em linguagem acessível e clara .
        Limite o reusmo à um único paragrafo, evitando detalhes excessivos, mas garantindo que os pontos principais sejam capturados 
    `;
    const response = await openai.chat.completions.create({
        model: 'nvidia/nemotron-3-ultra-550b-a55b:free',
        messages: [
            { role: "system", content: systemPromt },
            ...messages,
        ]
    })
    return response.choices[0].message.content ?? "";
}