import * as realine from 'node:readline/promises';
import type { History } from './types.ts';
import { streamResponse } from './utils/streamReponse.ts';

const rl = realine.createInterface({
    input: process.stdin,
    output: process.stdout
})

const history: History[] = []

while (true) {
    const userPrompt = await rl.question('Você (digite sua pergunta ou "sair para encerrar": ');
    if (userPrompt.toLowerCase() === "sair") {
        console.log("Encerrando o chatbot. Ate logo!");
        break;
    }

    history.push({ role: "user", content: userPrompt });
    process.stdout.write('Assistente: Estou gerando a respsota, aguarde por favor...  \n');

    const fullReponse: any = await streamResponse(history);

    history.push({ role: "assistant", content: fullReponse })
}

rl.close();