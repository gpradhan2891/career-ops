/**
 * Perplexity API client wrapper for career-ops
 * Uses OpenAI-compatible interface with Perplexity's base URL
 *
 * Setup: export PERPLEXITY_API_KEY=pplx-your-key-here
 * Or add PERPLEXITY_API_KEY=... to a .env file in project root
 */

import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

// Load .env if present
const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = join(__dirname, '..', '.env');
if (existsSync(envPath)) {
  const envContent = readFileSync(envPath, 'utf8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=');
      if (key && valueParts.length > 0) {
        process.env[key.trim()] = valueParts.join('=').trim();
      }
    }
  }
}

const PERPLEXITY_API_KEY = process.env.PERPLEXITY_API_KEY;
const BASE_URL = 'https://api.perplexity.ai';

if (!PERPLEXITY_API_KEY) {
  console.error('[career-ops] ERROR: PERPLEXITY_API_KEY is not set.');
  console.error('Run: export PERPLEXITY_API_KEY=pplx-your-key-here');
  console.error('Or add it to a .env file in the project root.');
  process.exit(1);
}

/**
 * Send a prompt to Perplexity and get a text response.
 * @param {string} prompt - The user prompt
 * @param {object} options
 * @param {string} [options.model='sonar-pro'] - Model to use
 * @param {string} [options.systemPrompt] - Optional system message
 * @param {number} [options.maxTokens=4096] - Max tokens for response
 * @param {number} [options.temperature=0.2] - Temperature
 * @returns {Promise<string>} - The text response
 */
export async function ask(prompt, options = {}) {
  const {
    model = 'sonar-pro',
    systemPrompt = 'You are an expert career advisor and job application specialist. Be precise, direct, and structured.',
    maxTokens = 4096,
    temperature = 0.2,
  } = options;

  const messages = [];
  if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
  messages.push({ role: 'user', content: prompt });

  const response = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${PERPLEXITY_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: maxTokens,
      temperature,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Perplexity API error ${response.status}: ${err}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content ?? '';
}

/**
 * Stream a response from Perplexity (for long evaluations)
 * @param {string} prompt
 * @param {object} options
 * @param {function} onChunk - Called with each text chunk
 */
export async function askStream(prompt, options = {}, onChunk) {
  const {
    model = 'sonar-pro',
    systemPrompt = 'You are an expert career advisor and job application specialist. Be precise, direct, and structured.',
    maxTokens = 4096,
    temperature = 0.2,
  } = options;

  const messages = [];
  if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
  messages.push({ role: 'user', content: prompt });

  const response = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${PERPLEXITY_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: maxTokens,
      temperature,
      stream: true,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Perplexity API error ${response.status}: ${err}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value);
    const lines = chunk.split('\n').filter(l => l.startsWith('data: '));
    for (const line of lines) {
      const jsonStr = line.slice(6);
      if (jsonStr === '[DONE]') continue;
      try {
        const parsed = JSON.parse(jsonStr);
        const text = parsed.choices?.[0]?.delta?.content ?? '';
        if (text) {
          fullText += text;
          if (onChunk) onChunk(text);
        }
      } catch {}
    }
  }

  return fullText;
}

/**
 * Batch evaluate multiple prompts concurrently
 * @param {Array<{id: string, prompt: string}>} items
 * @param {object} options
 * @param {number} [options.concurrency=3] - Max parallel requests
 * @returns {Promise<Array<{id: string, result: string}>>}
 */
export async function batchAsk(items, options = {}) {
  const { concurrency = 3, ...askOptions } = options;
  const results = [];
  for (let i = 0; i < items.length; i += concurrency) {
    const batch = items.slice(i, i + concurrency);
    const settled = await Promise.allSettled(
      batch.map(item =>
        ask(item.prompt, askOptions).then(result => ({ id: item.id, result }))
      )
    );
    for (const s of settled) {
      if (s.status === 'fulfilled') results.push(s.value);
      else results.push({ id: 'error', result: `ERROR: ${s.reason}` });
    }
  }
  return results;
}

export default { ask, askStream, batchAsk };
