import type { BackupView, ChangePasswordRequest, CommandRequest, CommandResult, ConfirmRequest, CreateSaveRequest, ErrorBody, ErrorCode, FriendProfile, FriendsView, LoginRequest, RecoverRequest, RecoveryCodeView, RegisterRequest, RestoreRequest, SaveView, SessionView } from '@fc/protocol';

export class ApiError extends Error {
  constructor(readonly code: ErrorCode | 'offline', message: string) { super(message); }
}
const OFFLINE = 'Der Server ist gerade nicht erreichbar. Bitte versuche es gleich noch einmal.';

async function send<T>(method: 'GET' | 'POST' | 'DELETE', path: string, body?: unknown): Promise<T> {
  let r: Response;
  try { r = await fetch(`/api${path}`, { method, credentials: 'same-origin', signal: AbortSignal.timeout(15_000), ...(body !== undefined && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) }); }
  catch { throw new ApiError('offline', OFFLINE); }
  if (r.status === 204) return undefined as T;
  const data: unknown = await r.json().catch(() => null);
  if (r.ok && data !== null) return data as T;
  const error = (data as ErrorBody | null)?.error;
  // Ohne Fehlertext kommt die Antwort nicht vom Spielserver, sondern von einem Vermittler davor.
  throw error ? new ApiError(error.code, error.message) : new ApiError('offline', OFFLINE);
}
export const api = {
  session: () => send<SessionView>('GET', '/session'),
  login: (b: LoginRequest) => send<SessionView>('POST', '/session', b),
  logout: () => send<void>('DELETE', '/session'),
  register: (b: RegisterRequest) => send<RecoveryCodeView>('POST', '/account', b),
  recover: (b: RecoverRequest) => send<RecoveryCodeView>('POST', '/account/recover', b),
  changePassword: (b: ChangePasswordRequest) => send<void>('POST', '/account/password', b),
  renewCode: (b: ConfirmRequest) => send<RecoveryCodeView>('POST', '/account/code', b),
  deleteAccount: (b: ConfirmRequest) => send<void>('POST', '/account/delete', b),
  createSave: (b: CreateSaveRequest) => send<SaveView>('POST', '/save', b),
  backups: () => send<BackupView[]>('GET', '/save/backups'),
  restore: (b: RestoreRequest) => send<SaveView>('POST', '/save/restore', b),
  friends: () => send<FriendsView>('GET', '/friends'),
  askFriend: (code: string) => send<{ result: 'asked' | 'friends' }>('POST', '/friends/ask', { code }),
  acceptFriend: (friend: string) => send<void>('POST', '/friends/accept', { friend }),
  removeFriend: (friend: string) => send<void>('POST', '/friends/remove', { friend }),
  sendGift: (friend: string, gift: number) => send<void>('POST', '/friends/gift', { friend, gift }),
  claimGift: (gift: string, revision: number) => send<CommandResult>('POST', '/friends/claim', { gift, revision }),
  tasteFriend: (b: { id: string; friend: string; revision: number; at: number }) => send<CommandResult>('POST', '/friends/taste', b),
  friendProfile: (friend: string) => send<FriendProfile>('GET', `/friends/profile/${friend}`),
  /** Bricht die Verbindung ab, geht dieselbe Anfrage noch einmal hinaus. Der Server zählt sie dank `id` nur einmal. */
  async command(b: CommandRequest): Promise<CommandResult> {
    for (let attempt = 1; ; attempt++) {
      try { return await send<CommandResult>('POST', '/save/command', b); }
      catch (e) { if (!(e instanceof ApiError) || e.code !== 'offline' || attempt === 3) throw e; await new Promise((r) => setTimeout(r, 400 * attempt)); }
    }
  },
};
