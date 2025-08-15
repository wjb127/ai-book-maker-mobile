import { useState } from 'react';
import { callClaudeAPI, ClaudeMessage } from '../config/claude';

interface UseClaudeAPIResult {
  generateContent: (messages: ClaudeMessage[]) => Promise<string>;
  loading: boolean;
  error: string | null;
}

export const useClaudeAPI = (): UseClaudeAPIResult => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateContent = async (messages: ClaudeMessage[]): Promise<string> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await callClaudeAPI(messages);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'API 호출 실패';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    generateContent,
    loading,
    error
  };
};