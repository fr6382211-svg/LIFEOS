/**
 * Vercel Serverless Function: Backend Proxy untuk AI Advisor
 * Menyimpan TOKEN_AI_LINGKARMAYA_API_KEY secara aman di Environment Variables Vercel
 * (tidak pernah diekspos ke browser atau repository GitHub).
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const apiKey = process.env.TOKEN_AI_LINGKARMAYA_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'TOKEN_AI_LINGKARMAYA_API_KEY belum diatur di Environment Variables Vercel.'
    });
  }

  const baseUrl = (process.env.AI_BASE_URL || 'https://tokenai.lingkarmaya.id').replace(/\/+$/, '');
  const defaultModel = process.env.AI_MODEL || 'deepseek-hemat:v4-flash';

  try {
    const { model, system, messages, max_tokens } = req.body || {};
    if (!Array.isArray(messages) || !messages.length) {
      return res.status(400).json({ error: 'Field messages wajib diisi.' });
    }

    const upstream = await fetch(`${baseUrl}/v1/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        Authorization: `Bearer ${apiKey}`,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: model || defaultModel,
        max_tokens: Number(max_tokens) || 700,
        system: system || '',
        messages
      })
    });

    const text = await upstream.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }

    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: data?.error?.message || data?.message || `Upstream HTTP ${upstream.status}`,
        status: upstream.status
      });
    }

    const reply =
      data?.content?.[0]?.text ||
      data?.choices?.[0]?.message?.content ||
      (typeof data === 'string' ? data : JSON.stringify(data));

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(502).json({ error: err.message || 'Gagal menghubungi server AI.' });
  }
}
