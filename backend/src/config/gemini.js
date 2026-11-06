import dotenv from 'dotenv';
dotenv.config();

export const getGeminiConfig = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  const isKeyValid = apiKey && apiKey.trim() !== '' && apiKey !== 'YOUR_GEMINI_API_KEY';
  const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  return {
    apiKey: isKeyValid ? apiKey.trim() : null,
    isConfigured: Boolean(isKeyValid),
    modelName,
  };
};

