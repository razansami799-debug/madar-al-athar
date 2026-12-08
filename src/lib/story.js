// Tourist stories must open on ANY phone that scans the QR code, without a
// backend. The installation record (no private farmer data) is encoded in the
// URL itself. Built-in demo stories use short ids.
import { DEMO_STORIES } from '../data/demo';

function b64urlEncode(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64urlDecode(s) {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function storyPayload(inst, { showFarm }) {
  return {
    v: 1, id: inst.id, ref: inst.ref, p: inst.product, s: inst.site, r: inst.region,
    m: inst.material, kg: inst.kg, ver: inst.verified ? 1 : 0, d: inst.date,
    f: showFarm ? inst.farm : undefined, demo: 1,
  };
}

export function storyUrl(inst, opts) {
  if (DEMO_STORIES[inst.id]) return `${window.location.origin}/story/${inst.id}`;
  return `${window.location.origin}/story/s?d=${b64urlEncode(JSON.stringify(storyPayload(inst, opts)))}`;
}

export function decodeStory(id, search) {
  if (id && DEMO_STORIES[id]) return DEMO_STORIES[id];
  const d = new URLSearchParams(search).get('d');
  if (!d) return null;
  try {
    const j = JSON.parse(b64urlDecode(d));
    if (j.v !== 1) return null;
    return { id: j.id, ref: j.ref, product: j.p, site: j.s, region: j.r, material: j.m, kg: Number(j.kg) || 0, verified: !!j.ver, date: j.d, farm: j.f, demo: !!j.demo };
  } catch {
    return null;
  }
}
