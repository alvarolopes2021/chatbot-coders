import { VectorRepository } from "../vectorRepository.ts";
import { chunkText } from "./chunkText.ts";
import { embed } from "./embed.ts";

export async function ingest(source: string, text: string, repo: VectorRepository) {
    const chunks = chunkText(text);
    for (const chunk of chunks) {
        const embedding = await embed(chunk);
        repo.insert(source, chunk, embedding);
    }

    console.log(`${chunks.length} chunks inseridos de ${source}`)
}