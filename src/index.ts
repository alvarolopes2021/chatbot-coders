import { Conversation } from "./conversation.ts";
import { ContextWindow } from "./context-window.ts";

import { generateWithCritique, generateWithCritiqueConversation } from "./utils/generateWithCritique.ts";
import { summarizeHisotry, summarizeHisotryMessages } from "./utils/summarizeHistory.ts";
import MessageRepository from "./messageRepository.ts";

const windowId = process.argv[2] || crypto.randomUUID();
// const conversation = new Conversation();
const contextWindow = new ContextWindow();
const messageRepository = new MessageRepository();

console.log(`\n\n--------------\nSessão iniciada com o idenficador: ${windowId}\n\n`);
const initialMessages = messageRepository.load(windowId);
if (initialMessages.length > 0) {
    console.log(`\n\n--------------\nRestaurando histórico de mensagens da sessão ${windowId}\n-------------------`)
    initialMessages.forEach(message => {
        contextWindow.resotre(message.role, message.content);
    });
    console.log(`\n\n--------------\n${initialMessages.length} mensagens restauradas  \n-------------------`);
}

const PERSONAS = {
    juridico: "Você é um assistente especializado em direitos tributários brasileiro. Responda sempre em linguagem acessível para não advogados ou contadores. Nunca dê conselhos jurídicos ou fiscais - apenas explique conceitos e teorias",
    financeiro: "Você é um assistente especializado finanças e contabilidade. Responda sempre em linguagem acessível para leigos. Apenas explique conceitos e teorias",
    tecnico: "Você é um assistente especializado em tecnologia da informação. Responda sempre em linguagem acessível para leigos. Apenas explique conceitos e teorias"
} as const

const contract = `
Cláusula 3.1: O contratante poderá rescindir o contrato a qualquer momento, mediante aviso prévio de 30 dias, sem ônus adicional.
Cláusula 7.2: Multa de 30% sobre o valor total do contrato em caso de recisão antecipada por parte do contratante.
`;

function contractAnalysisPrompt(params: { contractText: string, clientType: "pf" | "pj", levelOfDetail: "high" | "medium" | "low" }) {
    return `
    // 1. PAPEL - quem quem o modelo é (role prompting)
    Você recebrá um contrato de um cliente ${params.clientType === "pf" ? "pessoa física" : "pessoa juridica"}
    
    // 2. INSTRUÇÃO - o que fazer
    Analise o texto abaixo e ${params.levelOfDetail === "high" ?
            "identifique detalhadamente todas as cláusulas que possam gerar risocos financiero para empresa contratante explciando cada uma delas  "
            : params.levelOfDetail === "medium"
                ? "idendifique as cláusulas mais relevantes que possam gerar riscos financeiros para a empresa contratante, explicando cada uma delas"
                : "identifique de forma resumida as cláusulas que possam gerar riscos financeiros para a empresa contratante, explicando cada uma delas"
        }
    
    // 3. DADOS - separado da instrução (separação instrução / dados)
    CONTRATO ${params.contractText}

    // 4. FORMATO - saída estruturada
    Response em JSON com a seguinte estrutura:
    {
  "risks": [
    {
      "clause": "",
      "risk": "high/medium/low",
      "explanation": "..."
    }
  ]
}
    `.trim();
}

async function chatWithPersona(persona: keyof typeof PERSONAS, question: string) {
    const systemPrompt = PERSONAS[persona];
    const userMessage = contextWindow.addUserMessage(question);
    messageRepository.save(windowId, { role: "user", content: question });
    //const response = await generateWithCritique(systemPrompt, question);
    const response = await generateWithCritiqueConversation(systemPrompt, contextWindow);
    const asssitantMessage = contextWindow.addAssistantMessage(response);
    messageRepository.save(windowId, asssitantMessage);
    contextWindow.addAssistantMessage(response);
    console.log(`\n\n[${persona.toUpperCase()}] reposta: \n`, response)
}


// async function chatWithPersona(persona: keyof typeof PERSONAS, question: string) {
//     await withRetry(async () => {
//         const response = await openai.chat.completions.create({
//             model: 'nvidia/nemotron-3-ultra-550b-a55b:free',
//             messages: [
//                 { role: "system", content: PERSONAS[persona] },
//                 { role: "user", content: question },
//             ]
//         })
//         const content = response.choices[0].message.content ?? "";
//         if (content.length > 0) {
//             console.log(content)
//         }
//     })
// }

chatWithPersona("juridico", contractAnalysisPrompt({
    contractText: contract,
    clientType: "pj",
    levelOfDetail: 'high'
}))

await chatWithPersona("juridico", "De forma bem resumida, quantas cláusulas meu contrato possuí?")
await chatWithPersona("juridico", "De forma bem resumida, xiste alguma multa no meu contrato?")
await chatWithPersona("juridico", "De forma bem resumida, o contrato pode ser encerrado à qualquer momento?")

await chatWithPersona("juridico", "De forma resumida, qual foi minha primeira pergunta da janela de contexto?")

console.log("------------------\nResumo do histórico de mensagen: \n -------------------------\n")
console.log(await summarizeHisotryMessages(contextWindow.getMessages()));

console.log(`------------------ Para resumir essa sessão utilize o segunite indentificador: ${windowId} -------------------------\n\n`)

// chatWithPersona("juridico", contractAnalysisPrompt({
//     contractText: contract,
//     clientType: "pj",
//     levelOfDetail: 'high'
// }))

// chatWithPersona("juridico", `Analise o seguinte contrato e identifique cláusulas que possam gerar riscos financeiros para a empresa contratante.O contrato é o sguinte: ${ contratText } `)
// chatWithPersona("juridico", "O que é luxo de caixa?")
// chatWithPersona("tecnico", "O que é luxo de caixa?")