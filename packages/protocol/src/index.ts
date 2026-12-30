import { CommandSchema, LookSchema, ProfileSchema, type GameEvent, type Look, type SaveState } from '@fc/rules';
import { z } from 'zod';

/** Nachrichten zwischen Client und Server. Beide Seiten nutzen dieselben Prüfungen. */
export const PASSWORD_MIN = 10;
const email = z.string().trim().toLowerCase().max(254, 'Diese E-Mail-Adresse ist zu lang.').pipe(z.email('Das ist keine gültige E-Mail-Adresse.'));
const newPassword = z.string().min(PASSWORD_MIN, `Das Passwort braucht mindestens ${PASSWORD_MIN} Zeichen.`).max(200, 'Das Passwort darf höchstens 200 Zeichen haben.');
const anyPassword = z.string().min(1, 'Bitte gib dein Passwort ein.').max(200, 'E-Mail oder Passwort stimmt nicht.');

export const RegisterSchema = z.object({ email, password: newPassword }).strict();
export const LoginSchema = z.object({ email, password: anyPassword }).strict();
export const RecoverSchema = z.object({ email, code: z.string().min(1, 'Bitte gib den Wiederherstellungscode ein.').max(40), password: newPassword }).strict();
export const ChangePasswordSchema = z.object({ current: anyPassword, password: newPassword }).strict();
/** Zur Bestätigung heikler Schritte: Konto löschen, neuer Wiederherstellungscode */
export const ConfirmSchema = z.object({ password: anyPassword }).strict();
export const CreateSaveSchema = ProfileSchema.extend({ look: LookSchema.optional() }).strict();
/** `revision` ist der Stand, auf den sich der Client bezieht. `id` sorgt dafür, dass eine wiederholte Anfrage nur einmal zählt. */
export const MAX_COMMANDS = 50;
export const CommandRequestSchema = z.object({ id: z.uuid(), revision: z.int().min(1), commands: z.array(CommandSchema).min(1).max(MAX_COMMANDS) }).strict();
export const FriendCodeSchema = z.object({ code: z.string().trim().toUpperCase().min(4, 'Bitte gib den Freundescode ein.').max(20) }).strict();
export const FriendSchema = z.object({ friend: z.uuid() }).strict();
export const SendGiftSchema = z.object({ friend: z.uuid(), gift: z.int().min(0).max(63) }).strict();
export const ClaimGiftSchema = z.object({ gift: z.uuid(), revision: z.int().min(1) }).strict();
export const TasteSchema = z.object({ id: z.uuid(), friend: z.uuid(), revision: z.int().min(1), at: z.int().min(0).max(1200) }).strict();
export const RestoreSchema = z.object({ dayIndex: z.int().min(0), revision: z.int().min(1) }).strict();

export type RegisterRequest = z.input<typeof RegisterSchema>;
export type LoginRequest = z.input<typeof LoginSchema>;
export type RecoverRequest = z.input<typeof RecoverSchema>;
export type ChangePasswordRequest = z.input<typeof ChangePasswordSchema>;
export type ConfirmRequest = z.input<typeof ConfirmSchema>;
export type CreateSaveRequest = z.input<typeof CreateSaveSchema>;
export type CommandRequest = z.input<typeof CommandRequestSchema>;
export type RestoreRequest = z.input<typeof RestoreSchema>;

export interface SaveView { revision: number; state: SaveState }
export interface SessionView { account: { email: string } | null; save: SaveView | null }
export interface RecoveryCodeView { recoveryCode: string }
/** `failed`: Befehle, die gegen eine Spielregel verstießen. Sie hatten keine Wirkung, die übrigen zählen. */
export interface CommandResult { save: SaveView; events: GameEvent[]; failed: { index: number; message: string }[] }
export interface FriendView { id: string; playerName: string; farmName: string; look: Look; level: number; dayIndex: number; /** heute schon beschenkt */ gifted: boolean; /** hat in den letzten sieben echten Tagen gespielt */ active: boolean; /** Mitbringsel für die Festtafel */ brings: string }
/** Was Freunde voneinander sehen dürfen. Konto und Münzen gehören nicht dazu. */
export interface FriendProfile extends FriendView { birthday: SaveState['profile']['birthday']; married: string | null; kids: string[]; skills: SaveState['player']['xp']; pet: string | null; animals: number; crops: number; dishes: number; fish: number; museum: number; deepest: number; achievements: number }
export interface FriendsView { code: string; friends: FriendView[]; requests: { id: string; playerName: string; farmName: string }[]; gifts: { id: string; from: string; item: string; n: number }[] }
export interface BackupView { dayIndex: number; coins: number; madeAt: number }

export const ERROR_CODES = ['invalid', 'unauthorized', 'forbidden', 'not_found', 'conflict', 'too_many', 'internal'] as const;
export type ErrorCode = (typeof ERROR_CODES)[number];
export interface ErrorBody { error: { code: ErrorCode; message: string } }
