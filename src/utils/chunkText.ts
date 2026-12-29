export function chunkText(text: string, size = 500, overlap = 100): string[] {
    const chunks: string[] = [];
    let start = 0;

    //O prazo de 
    //O prazo de entrega é de 5 dias úteis.

    while (start < text.length) {
        chunks.push(text.slice(start, start + size));
        start += size - overlap;
    }

    return chunks;
}