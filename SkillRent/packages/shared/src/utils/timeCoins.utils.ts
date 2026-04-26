/**
 * Time Coins Utilities
 * --------------------
 * Internal barter currency: 1 Time Coin = 30 minutes of any skill.
 * Used for Skill Swap and Skill Legacy payments.
 */

export const MINUTES_PER_COIN = 30;

export interface TimeCoinTransfer {
  fromUserId: string;
  toUserId: string;
  amount: number;
  reason: 'swap' | 'legacy_payment' | 'gift' | 'reward';
  missionId?: string;
  programId?: string;
}

export interface TimeCoinBalance {
  available: number;
  pending: number;
  totalEarned: number;
  totalSpent: number;
}

/** Convert hours of work to Time Coins */
export function hoursToCoins(hours: number): number {
  return Math.round((hours * 60) / MINUTES_PER_COIN);
}

/** Convert Time Coins to hours */
export function coinsToHours(coins: number): number {
  return parseFloat(((coins * MINUTES_PER_COIN) / 60).toFixed(1));
}

/** Convert Time Coins to minutes */
export function coinsToMinutes(coins: number): number {
  return coins * MINUTES_PER_COIN;
}

/** Calculate the swap equivalence between two skills */
export function calculateSwapEquivalence(
  skillAHourlyRate: number,
  skillBHourlyRate: number,
  hoursOffered: number,
): { hoursRequired: number; coinsOffered: number; coinsRequired: number; ratio: number } {
  const ratio = skillAHourlyRate / Math.max(skillBHourlyRate, 1);
  const hoursRequired = parseFloat((hoursOffered * ratio).toFixed(1));
  return {
    hoursRequired,
    coinsOffered: hoursToCoins(hoursOffered),
    coinsRequired: hoursToCoins(hoursRequired),
    ratio: parseFloat(ratio.toFixed(2)),
  };
}

/** Validate a transfer (sufficient balance, positive amount) */
export function validateTransfer(balance: TimeCoinBalance, amount: number): { valid: boolean; error?: string } {
  if (amount <= 0) return { valid: false, error: 'Amount must be positive' };
  if (amount > balance.available) return { valid: false, error: 'Insufficient Time Coins' };
  if (!Number.isInteger(amount)) return { valid: false, error: 'Amount must be a whole number' };
  return { valid: true };
}

/** Format Time Coins for display */
export function formatTimeCoins(coins: number): string {
  if (coins === 1) return '1 TC';
  return `${coins} TC`;
}

/** Format Time Coins with time equivalent */
export function formatTimeCoinsWithTime(coins: number): string {
  const hours = coinsToHours(coins);
  if (hours < 1) return `${coins} TC (${coinsToMinutes(coins)} min)`;
  return `${coins} TC (${hours}h)`;
}
