// Vercel Node serverless function: POST /api/classify
// Optional REAL image classification with Claude (vision + structured JSON output).
// It is only active when ANTHROPIC_API_KEY is set in the Vercel project's
// environment variables. The key never reaches the browser. Without it this
// endpoint answers 501 and the web app falls back to its clearly labelled
// on-device simulation.
import Anthropic from '@anthropic-ai/sdk';

const MATERIALS = ['palm_fronds', 'palm_midribs', 'palm_fibre', 'pruning_residue', 'not_palm_waste'];
const QUALITIES = ['excellent', 'good', 'medium', 'unknown'];

const SCHEMA = {
  type: 'object',
  properties: {
    material: { type: 'string', enum: MATERIALS },
    quality: { type: 'string', enum: QUALITIES },
    confidence: { type: 'number' },
    visible_evidence: { type: 'string' },
    moisture_or_impurities: { type: 'string' },
  },
  required: ['material', 'quality', 'confidence', 'visible_evidence', 'moisture_or_impurities'],
  additionalProperties: false,
};

const SYSTEM = `You classify photos of date-palm agricultural waste for a farmer registry in Madinah, Saudi Arabia.
Choose exactly one material:
- palm_fronds: whole or cut fronds / leaflets (saaf, khoos)
- palm_midribs: stripped frond midribs (jareed), long straight sticks
- palm_fibre: brown fibrous mesh from the trunk crown (lif)
- pruning_residue: mixed pruning waste (frond bases/karab, spathes, mixed cuttings)
- not_palm_waste: the photo does not show date-palm waste
Quality: excellent = dry and clean; good = needs minor sorting; medium = visible moisture, soil or impurities; unknown = cannot judge.
confidence is 0..1 and must reflect real uncertainty from the photo alone. Never guess quantity.
visible_evidence and moisture_or_impurities: one short sentence each, in Arabic.`;

export default async function handler(req, res) {
  if (req.method === 'GET') {
    // capability probe for the UI (never reveals the key)
    res.status(200).json({ configured: Boolean(process.env.ANTHROPIC_API_KEY) });
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method_not_allowed' });
    return;
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    res.status(501).json({ error: 'ai_not_configured', message: 'ANTHROPIC_API_KEY is not set on the server.' });
    return;
  }
  const { image, mediaType = 'image/jpeg' } = req.body || {};
  if (typeof image !== 'string' || image.length < 100 || image.length > 3_500_000) {
    res.status(400).json({ error: 'invalid_image' });
    return;
  }
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(mediaType)) {
    res.status(400).json({ error: 'unsupported_media_type' });
    return;
  }
  const client = new Anthropic();
  try {
    const response = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 4096,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
      system: SYSTEM,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: mediaType, data: image } },
            { type: 'text', text: 'Classify the agricultural waste in this photo.' },
          ],
        },
      ],
    });
    if (response.stop_reason === 'refusal') {
      res.status(422).json({ error: 'refused' });
      return;
    }
    const text = response.content.find((b) => b.type === 'text');
    if (!text) {
      res.status(502).json({ error: 'empty_response' });
      return;
    }
    const result = JSON.parse(text.text);
    res.status(200).json({ ...result, model: response.model, source: 'claude' });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      res.status(429).json({ error: 'rate_limited' });
    } else if (error instanceof Anthropic.AuthenticationError) {
      res.status(500).json({ error: 'server_key_invalid' });
    } else if (error instanceof Anthropic.APIError) {
      res.status(502).json({ error: 'upstream_error', status: error.status });
    } else if (error instanceof SyntaxError) {
      res.status(502).json({ error: 'invalid_json_from_model' });
    } else {
      res.status(500).json({ error: 'internal_error' });
    }
  }
}
