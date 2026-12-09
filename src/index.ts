import { openai } from "./clients/openai.ts"

const response = await openai.chat.completions.create({
    model: 'meta/muse-ember-1.1:free',
    messages: [
        { role: "user", content: "Me explique RAG em 3 paragráfos como seu eu fosse uma pessoa leiga em IA " },
    ]
})

console.log(response.choices[0].message.content)