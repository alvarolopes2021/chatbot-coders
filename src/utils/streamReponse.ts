import { openai } from '../clients/openai.ts';
import type { Message } from '../types.ts';

export async function streamResponse(history: Message[]) {
    let fullReposne = "";

    const stream = await openai.chat.completions.create({
        model: 'nvidia/nemotron-3-ultra-550b-a55b:free',
        messages: [
            { role: "system", content: process.argv[2] || "Você um assitente útil e prestativo" },
            ...history
        ],
        stream: true
    });

    for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta.content;
        if (delta) {
            process.stdout.write(delta);
            fullReposne += delta;
        }
    }

    return fullReposne;
}