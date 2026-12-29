export function hybridScore(semantic: number, keyword: number, alpha = 0.7) {
    // alpha -> quanto de pesoa  busca smeantica tem 
    return alpha * semantic + (1 - alpha) * keyword;
}