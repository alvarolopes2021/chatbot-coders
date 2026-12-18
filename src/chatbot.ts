import * as readline from 'node:readline/promises';
import type { Message } from './types.ts';
import { streamResponse } from './utils/streamReponse.ts';
import { ContextWindow } from './context-window.ts';
import MessageRepository from './messageRepository.ts';
import maybeCompress from './utils/meybeComrpess.ts';
import { stitchContext } from './utils/stitchContext.ts';


const systemPrompt = process.argv[2];
const windowId = process.argv[3] || crypto.randomUUID();

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const contextWindow = new ContextWindow();
const messageRepository = new MessageRepository();
//const history: Message[] = []
const initialMessages = messageRepository.load(windowId);
initialMessages.forEach(message => {
    contextWindow.resotre(message.role, message.content);
});

while (true) {
    const userPrompt = await rl.question('Você (digite sua pergunta ou "sair para encerrar": ');
    if (userPrompt.toLowerCase() === "sair") {
        console.log("Encerrando o chatbot. Ate logo!");
        break;
    }
    messageRepository.save(windowId, contextWindow.addUserMessage(userPrompt));

    const compressed = await maybeCompress(contextWindow);
    const stitched = stitchContext({
        recentMessages: compressed
    });

    process.stdout.write('Assistente: Estou gerando a respsota, aguarde por favor...  \n');

    const fullReponse: any = await streamResponse(stitched);

    messageRepository.save(windowId, contextWindow.addAssistantMessage(fullReponse));
}
console.log(`Para reusmir a sessão utilize o identificador: ${windowId}`)

rl.close();