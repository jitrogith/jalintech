const SOCIAL_KEYS = [
  'youtube',
  'instagram',
  'facebook',
  'tiktok',
  'threads',
  'pinterest',
  'discord',
  'x',
  'linkedin',
];

function buildDefaultSocialLinks(handleSlug = 'jalintech') {
  const clean = String(handleSlug || 'jalintech').replace(/[^a-zA-Z0-9._-]/g, '');
  return {
    youtube: { enabled: true, url: `https://youtube.com/@${clean}` },
    instagram: { enabled: true, url: `https://instagram.com/${clean}` },
    facebook: { enabled: true, url: `https://facebook.com/${clean}` },
    tiktok: { enabled: true, url: `https://tiktok.com/@${clean}` },
    threads: { enabled: false, url: '' },
    pinterest: { enabled: false, url: '' },
    discord: { enabled: false, url: '' },
    x: { enabled: false, url: '' },
    linkedin: { enabled: false, url: '' },
  };
}

function parseSocialLinks(val, fallback) {
  const base =
    fallback && typeof fallback === 'object' && !Array.isArray(fallback)
      ? fallback
      : buildDefaultSocialLinks();

  let parsed = val;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) {
      parsed = {};
    } else {
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        parsed = {};
      }
    }
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    parsed = {};
  }

  const out = {};
  for (const key of SOCIAL_KEYS) {
    const def = base[key] || { enabled: false, url: '' };
    const incoming = parsed[key];
    if (incoming && typeof incoming === 'object') {
      out[key] = {
        enabled: incoming.enabled !== undefined ? Boolean(incoming.enabled) : Boolean(def.enabled),
        url: typeof incoming.url === 'string' ? incoming.url.trim() : String(def.url || ''),
      };
    } else {
      out[key] = { enabled: Boolean(def.enabled), url: String(def.url || '') };
    }
  }
  return out;
}

module.exports = {
  SOCIAL_KEYS,
  buildDefaultSocialLinks,
  parseSocialLinks,
};
