import { openai } from "./clients/openai.ts"
import { Conversation } from "./conversation.ts";
import { generateWithCritique, generateWithCritiqueConversation } from "./utils/generateWithCritique.ts";
import { withRetry } from "./utils/withRetry.ts";

const conversation = new Conversation();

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
    conversation.addUserMessage(question);
    //const response = await generateWithCritique(systemPrompt, question);
    const response = await generateWithCritiqueConversation(systemPrompt, conversation);
    conversation.addAssistantMessage(response);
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


// chatWithPersona("juridico", contractAnalysisPrompt({
//     contractText: contract,
//     clientType: "pj",
//     levelOfDetail: 'high'
// }))

// chatWithPersona("juridico", `Analise o seguinte contrato e identifique cláusulas que possam gerar riscos financeiros para a empresa contratante.O contrato é o sguinte: ${ contratText } `)
// chatWithPersona("juridico", "O que é luxo de caixa?")
// chatWithPersona("tecnico", "O que é luxo de caixa?")