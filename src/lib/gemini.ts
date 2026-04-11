// Gemini API stub — provides placeholder implementations
// Replace with actual Gemini SDK integration when API key is configured

interface GeminiChatParams {
  apiKey?: string;
  messages: Array<{ role: string; content: string }>;
  systemPrompt?: string;
}

interface GeminiJSONParams {
  apiKey?: string;
  prompt: string;
}

export async function callGeminiChat(params: GeminiChatParams): Promise<{ text: string }> {
  const lastMsg = params.messages[params.messages.length - 1]?.content || '';
  return {
    text: `I'm the ExportMitra AI assistant. You asked: "${lastMsg.substring(0, 80)}...". This feature requires Gemini API configuration.`,
  };
}

export async function callGeminiJSON<T = unknown>(params: GeminiJSONParams): Promise<{ data: T }> {
  return { data: [] as unknown as T };
}
