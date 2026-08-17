import fetch from 'node-fetch';

// Controller for OpenAI chat proxy
export const chatWithAI = async (req, res) => {
  try {
    const OPENAI_KEY = process.env.OPENAI_API_KEY;
    if (!OPENAI_KEY) {
      return res.status(503).json({ error: 'AI feature disabled: missing OPENAI_API_KEY' });
    }

    const { message, history = [] } = req.body;
    if (!message) return res.status(400).json({ error: 'No message provided' });

    const systemPrompt = {
      role: 'system',
      content:
        'You are a helpful assistant. Answer clearly and concisely. For medical questions provide general guidance and advise consulting a qualified healthcare professional when appropriate.'
    };

    const messages = [systemPrompt, ...history, { role: 'user', content: message }];

    const resp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_KEY}`,
      },
      body: JSON.stringify({ model: 'gpt-3.5-turbo', messages, max_tokens: 800, temperature: 0.7 }),
    });

    if (!resp.ok) {
      const txt = await resp.text();
      return res.status(resp.status).json({ error: txt });
    }

    const data = await resp.json();
    const reply = data.choices?.[0]?.message?.content?.trim() ?? '';

    return res.json({ reply, raw: data });
  } catch (err) {
    console.error('AI chat error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
};
