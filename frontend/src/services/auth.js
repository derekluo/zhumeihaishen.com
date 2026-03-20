const TOKEN_KEY = 'qiniu_site_token';
const EXPIRES_AT_KEY = 'qiniu_site_token_expires_at';

function parseExpiresIn(expiresIn) {
  if (!expiresIn || typeof expiresIn !== 'string') return 3600;
  const match = expiresIn.match(/^(\d+)([smhd])$/i);
  if (!match) return 3600;
  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  if (unit === 's') return value;
  if (unit === 'm') return value * 60;
  if (unit === 'h') return value * 3600;
  if (unit === 'd') return value * 86400;
  return 3600;
}

export function saveToken(token, expiresIn) {
  const ttl = parseExpiresIn(expiresIn);
  const expiresAt = Date.now() + ttl * 1000;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(EXPIRES_AT_KEY, String(expiresAt));
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(EXPIRES_AT_KEY);
}

export function getToken() {
  if (!hasValidToken()) return '';
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function hasValidToken() {
  const token = localStorage.getItem(TOKEN_KEY);
  const expiresAt = Number(localStorage.getItem(EXPIRES_AT_KEY) || '0');
  if (!token || !expiresAt) return false;
  if (Date.now() >= expiresAt) {
    clearToken();
    return false;
  }
  return true;
}
