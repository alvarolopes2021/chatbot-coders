import { consineSimilatrity } from './utils/cosineSimilarity.ts';
import { embed } from './utils/embed.ts';
import { VectorRepository } from './vectorRepository.ts';

const vectorRepository = new VectorRepository(":memory:")


// exmplos de documentos 
const doc1 = "O prazo de entrega é de 5 dias úteis."
const doc2 = "Aceitamos cartão de crédito, boleto e PIX";
const doc3 = "Para cancelar, acesse Configurações > Cancelar pedido";

// 
vectorRepository.insert("faq", doc1, await embed(doc1))
vectorRepository.insert("faq", doc2, await embed(doc2))
vectorRepository.insert("faq", doc3, await embed(doc3))

const input = await embed("Qual o prazo de entraga?"); //input em foramto de embeddings 
const results = vectorRepository.search(input);

results.forEach((r) => console.log(`Score ${r.score.toFixed(2)} - ${r.chunk} `))

/*
const doc = await embed("Meu nome é Tiburcio e tenho 32 anos ");
const question = await embed("Quantos anos o Tiburcio tem? ");
*/

/*
console.log(doc);
console.log(question);
console.log(`Similaridade: ${ consineSimilatrity(doc, question) }`);
*/