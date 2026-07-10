const CLAUDE_API_URL = process.env.EXPO_PUBLIC_CLAUDE_PROXY_URL
  || (typeof window !== 'undefined'
    ? '/api/claude'
    : 'https://ai-book-maker-mobile.vercel.app/api/claude');

export interface ClaudeMessage {
  role: 'user' | 'assistant';
  content: string;
}

export const callClaudeAPI = async (messages: ClaudeMessage[]) => {
  try {
    const response = await fetch(CLAUDE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'claude-3-sonnet-20240229',
        max_tokens: 4000,
        messages: messages
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();
    return data.content[0].text;
  } catch (error) {
    console.error('Claude API Error:', error);
    throw error;
  }
};
