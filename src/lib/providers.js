// OpenAI-compatible providers. Every preset uses the /chat/completions shape so
// one implementation works for cloud APIs and a local Ollama server.
export const PROVIDERS = [
  {
    id: 'openai',
    name: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    keyHint: 'sk-…',
    keyUrl: 'https://platform.openai.com/api-keys',
    note: 'Create a key in your OpenAI account. Usage is billed by OpenAI.',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    model: 'openai/gpt-4o-mini',
    keyHint: 'sk-or-…',
    keyUrl: 'https://openrouter.ai/keys',
    note: 'One key for many models. Pick any model slug supported by OpenRouter.',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    model: 'gemini-2.5-flash',
    keyHint: 'AIza…',
    keyUrl: 'https://aistudio.google.com/app/apikey',
    note: 'Uses Gemini’s OpenAI-compatible endpoint.',
  },
  {
    id: 'groq',
    name: 'Groq',
    baseUrl: 'https://api.groq.com/openai/v1',
    model: 'llama-3.3-70b-versatile',
    keyHint: 'gsk_…',
    keyUrl: 'https://console.groq.com/keys',
    note: 'Fast hosted inference. Free tier available at the time of writing.',
  },
  {
    id: 'ollama',
    name: 'Ollama (local)',
    baseUrl: 'http://localhost:11434/v1',
    model: 'llama3.1',
    keyHint: 'No key needed',
    keyUrl: 'https://ollama.com',
    note: 'Runs on your own laptop. Install Ollama, then run: ollama pull llama3.1',
    keyOptional: true,
  },
  {
    id: 'custom',
    name: 'Custom OpenAI-compatible',
    baseUrl: '',
    model: '',
    keyHint: 'Your API key',
    keyUrl: '',
    note: 'Use any server that implements POST /chat/completions.',
    keyOptional: true,
  },
];

export function providerById(id) {
  return PROVIDERS.find((provider) => provider.id === id) || PROVIDERS[0];
}
