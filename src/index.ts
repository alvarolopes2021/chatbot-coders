import { openai } from "./clients/openai.ts"

const response = await openai.chat.completions.create({
    model: 'meta/muse-ember-1.1:free',
    messages: [
        { role: "user", content: "Me explique IA em 1 paragráfo como seu eu fosse uma pessoa leiga em IA " },
    ],
    stream: true
})

for await (const chunk of response) {
    const content = chunk.choices[0].delta.content ?? "";
    if (content.length > 0) {
        process.stdout.write(content)
    }
}