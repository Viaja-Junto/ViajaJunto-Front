/** Segundos até o token expirar, lidos do `exp` do JWT. Token inválido ou sem `exp`: `null`. */
function jwtExpiresIn(token: string, now = Date.now()) {
  const payload = token.split('.')[1];

  if (!payload) {
    return null;
  }

  try {
    const json: unknown = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    const exp = typeof json === 'object' && json !== null && 'exp' in json ? Number(json.exp) : NaN;
    const seconds = Math.floor(exp - now / 1000);
    return Number.isFinite(seconds) && seconds > 0 ? seconds : null;
  } catch {
    return null;
  }
}

export { jwtExpiresIn };
