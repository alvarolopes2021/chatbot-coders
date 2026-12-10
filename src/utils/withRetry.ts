import OpenAI from "openai";

const TOO_MANY_REQUESTS = 429;
const SERVER_ERROR = 500;

export async function withRetry<T>(fn: () => Promise<T>, retries: number = 3, delayInSeconds: number = 1000): Promise<T> {
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            return await fn();
        }
        catch (error) {
            const isRetryable =
                error instanceof OpenAI.RateLimitError ||
                error instanceof OpenAI.APIConnectionError ||
                error instanceof OpenAI.APIConnectionTimeoutError ||
                error instanceof OpenAI.APIError &&
                (error.status === TOO_MANY_REQUESTS || error.status >= SERVER_ERROR);

            if (!isRetryable || attempt === retries) {
                throw error;
            }
            const exponentialDelay = Math.pow(2, attempt) * (delayInSeconds * 1000); // exponential backoff
            console.warn(`Attempt ${attempt} failed. Retrying in ${exponentialDelay}ms`)

            await new Promise((resolve) => setTimeout(resolve, exponentialDelay));
        }
    }

    throw new Error("Unreachable code: This should never be reached")
}