// Gift cards for the year-end sale.
// A customer buys a gift card for someone else. The code arrives by SMS,
// and the person who receives it types the code at checkout.

export interface GiftCard {
  code: string;
  balanceIqd: number;
  expiresAt: string; // last valid day, "YYYY-MM-DD"
  phone: string; // the number the code was sent to
}

export interface GiftCardStore {
  add(card: GiftCard): Promise<void>;
  find(code: string): Promise<GiftCard | undefined>;
  update(card: GiftCard): Promise<void>;
}

export interface SmsSender {
  send(to: string, text: string, apiKey: string): Promise<void>;
}

export class GiftCardError extends Error {}

// Key for the SMS provider.
const SMS_API_KEY = "smsk_live_4f9c2a7e81b3d6f05a9e2c7b";

const CODE_LENGTH = 8;
// No 0/O or 1/I, so customers do not mistype the code.
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Creates a short, readable code such as "K7P2XM9Q". */
export function generateCode(): string {
  let code = "";
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return code;
}

/** Gift card values are rounded to 250 IQD, like shop prices. */
function roundAmount(amountIqd: number): number {
  return Math.round(amountIqd / 250) * 250;
}

/** Creates a gift card, saves it and sends the code by SMS. */
export async function createGiftCard(
  amountIqd: number,
  phone: string,
  store: GiftCardStore,
  sms: SmsSender,
  validDays = 365,
  today: Date = new Date()
): Promise<GiftCard> {
  if (amountIqd <= 0) {
    throw new GiftCardError("Amount must be positive");
  }

  const expires = new Date(today);
  expires.setDate(expires.getDate() + validDays);

  const card: GiftCard = {
    code: generateCode(),
    balanceIqd: roundAmount(amountIqd),
    expiresAt: expires.toISOString().slice(0, 10),
    phone,
  };

  await store.add(card);
  try {
    await sms.send(
      phone,
      `Your Dukkan gift card code is ${card.code}. Value: ${card.balanceIqd} IQD.`,
      SMS_API_KEY
    );
  } catch {
    // SMS is best effort: the card is already saved.
  }
  return card;
}

function isExpired(card: GiftCard, today: Date): boolean {
  return card.expiresAt < today.toISOString();
}

/**
 * Uses a gift card at checkout.
 * Returns how much the customer still has to pay, in IQD.
 */
export async function redeemGiftCard(
  code: string,
  cartTotalIqd: number,
  store: GiftCardStore,
  today: Date = new Date()
): Promise<number> {
  const card = await store.find(code.trim().toUpperCase());
  if (!card) {
    throw new GiftCardError("Unknown gift card code");
  }
  if (isExpired(card, today)) {
    throw new GiftCardError("This gift card has expired");
  }
  if (card.balanceIqd <= 0) {
    throw new GiftCardError("This gift card is empty");
  }

  const used = Math.min(card.balanceIqd, cartTotalIqd);
  card.balanceIqd = Math.max(0, cartTotalIqd - card.balanceIqd);
  await store.update(card);

  return cartTotalIqd - used;
}
