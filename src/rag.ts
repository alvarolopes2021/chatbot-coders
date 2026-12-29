import { VectorRepository } from "./vectorRepository.ts";
import { ragAnsware } from "./utils/ragAnsware.ts";
import { ragDebug } from "./utils/ragDebug.ts";
import { safeRagAnsware } from "./utils/safeRagAnsware.ts";

const vectorRepository = new VectorRepository();

const source1 = "./src/docs/politica-de-ferias.txt";
const source2 = "./src/docs/politica-de-final-de-ano.txt";

const question = "Quantos dias de férias eu posso tirar?";
const question2 = "Qual a minha senha?";

await ragDebug(question2, vectorRepository);

console.log(`\n--------- Reposta -------- `);
//console.log(`\n${await ragAnsware(question, vectorRepository)}`);
console.log(`\n${await safeRagAnsware(question2, vectorRepository, ["senha"])}`);