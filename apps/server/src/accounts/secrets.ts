import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto';

/** Ohne 0, O, 1, I und L, damit sich niemand beim Abschreiben vertut */
const CODE_CHARS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const COST = 32768;

export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
export const newToken = () => randomBytes(32).toString('base64url');
export const newRecoveryCode = () => Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join('')).join('-');
export const plainCode = (code: string) => code.toUpperCase().replace(/[^0-9A-Z]/g, '');

const derive = (secret: string, salt: Buffer, cost: number) => new Promise<Buffer>((resolve, reject) =>
  scrypt(secret.normalize('NFKC'), salt, 32, { N: cost, r: 8, p: 1, maxmem: 96 * 1024 * 1024 }, (e, key) => (e ? reject(e) : resolve(key))));

export async function hashSecret(secret: string): Promise<string> {
  const salt = randomBytes(16);
  return ['scrypt', COST, salt.toString('base64'), (await derive(secret, salt, COST)).toString('base64')].join('$');
}
const DUMMY = ['scrypt', COST, randomBytes(16).toString('base64'), randomBytes(32).toString('base64')].join('$');
/** Rechnet auch ohne Konto, damit die Antwortzeit nicht verrät, ob es eine Adresse gibt. */
export async function secretMatches(secret: string, stored: string | undefined): Promise<boolean> {
  const [, cost, salt, hash] = (stored ?? DUMMY).split('$') as [string, string, string, string];
  const want = Buffer.from(hash, 'base64'), got = await derive(secret, Buffer.from(salt, 'base64'), Number(cost));
  return timingSafeEqual(want, got) && stored !== undefined;
}
