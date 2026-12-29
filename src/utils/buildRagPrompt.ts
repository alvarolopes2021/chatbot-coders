import type { RagExample } from "../types.ts";

export function buildRagPrompt(question: string, chunks: string[], examples?: RagExample[]) {
    const context = chunks.join("\n\n--\n\n\n")
    const fewShot = examples?.map((example) => `Pergunta: ${example.q}\nResposta: ${example.a}`).join("\n\n") ?? ""

    //temos separação de contexto
    // temos instrução, contexto e exemplo

    //temos chain of chain -> reduz alucinação -> raciocinio primeiro

    //fewShot -> são os exemplos 
    return `
    [Instrução]
    Responda a primeira pergunta usando APENAS o contexto abaixo
    Primeiro, raciocine sobre quasi partes do contexto são relevantes.
    Segundo, formule uma resposta final.
    Se a resposta não estiver no contexto, diga "Não encontrei informações suficientes para esta pergunta"

    ${fewShot ? `[Exemplos\n${fewShot}]` : ""}

    [Context]
    ${context}

    [Pergunta]
    ${question}
    `
}