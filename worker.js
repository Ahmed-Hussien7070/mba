// Cloudflare Worker: توليد صور مجاني لاستوديو الحكايات
// الربط المطلوب: Workers AI باسم AI. (اختياري) متغير SECRET ككلمة سر.
export default {
  async fetch(req, env) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'content-type,x-key',
      'Access-Control-Allow-Methods': 'POST,OPTIONS'
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return new Response('ok', { headers: cors });
    if (env.SECRET && req.headers.get('x-key') !== env.SECRET) {
      return new Response('unauthorized', { status: 401, headers: cors });
    }
    try {
      const b = await req.json();
      const prompt = String(b.prompt || '').slice(0, 1500);
      if (!prompt) return new Response('no prompt', { status: 400, headers: cors });
      if (b.model === 'flux') {
        const out = await env.AI.run('@cf/black-forest-labs/flux-1-schnell', { prompt, steps: 6 });
        const bin = Uint8Array.from(atob(out.image), c => c.charCodeAt(0));
        return new Response(bin, { headers: { ...cors, 'Content-Type': 'image/jpeg' } });
      }
      const w = Math.min(1024, Math.max(256, (b.width | 0) || 1024));
      const h = Math.min(1024, Math.max(256, (b.height | 0) || 576));
      const out = await env.AI.run('@cf/bytedance/stable-diffusion-xl-lightning', { prompt, width: w, height: h, num_steps: 6 });
      return new Response(out, { headers: { ...cors, 'Content-Type': 'image/png' } });
    } catch (e) {
      return new Response('error: ' + (e && e.message || e), { status: 500, headers: cors });
    }
  }
};
