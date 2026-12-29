import { openai } from "../clients/openai.ts";
import { VectorRepository } from "../vectorRepository.ts";
import { buildRagPrompt } from "./buildRagPrompt.ts";
import { embed } from "./embed.ts";
import { ragAnsware } from "./ragAnsware.ts";

export async function safeRagAnsware(question: string, repo: VectorRepository, blockedSignals: string[]) {

    // guarda 1. validar que a pergunta não tente extrair infromaçõe fora de escopo
    if (blockedSignals.some(b => question.toLowerCase().includes(b.toLowerCase()))) {
        return "Não posso responder a este tipo de pergunta com base nos documentos disponíveis"
    }

    // 1. embeds a pergunta
    const questionEmbeddings = await embed(question);

    // 2. busca os chunks mais relevantes 
    const results = repo.search(question, questionEmbeddings);

    //guarda 2 : verificar se há contexto minimanente relevante antes de chamar o LLM
    if (results.length == 0) {
        return "Não encontrei informações suficientes para esta pergunta"
    }

    return ragAnsware(question, repo);
}