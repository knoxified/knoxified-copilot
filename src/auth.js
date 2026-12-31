// The dashboard signs a short-lived token after it has checked the login.
// A user ID on its own gets nobody in.
const enc = new TextEncoder();
const b64 = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const key = (secret) => crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

export async function signToken(claims, secret) {
  const body = b64(enc.encode(JSON.stringify(claims)));
  const sig = await crypto.subtle.sign('HMAC', await key(secret), enc.encode(body));
  return `${body}.${b64(new Uint8Array(sig))}`;
}

export async function verifyToken(token, secret) {
  if (!secret || !token) return null;
  try {
    const [body, sig] = token.split('.');
    if (!(await crypto.subtle.verify('HMAC', await key(secret), unb64(sig), enc.encode(body)))) return null;
    const claims = JSON.parse(new TextDecoder().decode(unb64(body)));
    return claims.uid && claims.exp > Date.now() / 1000 ? claims : null;
  } catch {
    return null;
  }
}
