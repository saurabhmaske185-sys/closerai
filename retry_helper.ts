export async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  baseDelayMs: number = 1000
): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await operation();
    } catch (error: any) {
      attempt++;
      if (attempt >= maxRetries) {
        throw error;
      }
      const isRateLimit = error.message && (error.message.includes("429") || error.message.includes("503") || error.message.includes("quota") || error.message.includes("high demand"));
      if (!isRateLimit) {
        throw error; // Only retry on rate limits or 503
      }
      console.warn(`Retry attempt ${attempt} due to API error: ${error.message}`);
      await new Promise(resolve => setTimeout(resolve, baseDelayMs * Math.pow(2, attempt - 1)));
    }
  }
}
