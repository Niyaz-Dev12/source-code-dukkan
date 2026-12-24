import { describe, it, expect } from "vitest";
import {
  createGiftCard,
  GiftCard,
  GiftCardError,
  GiftCardStore,
  redeemGiftCard,
  SmsSender,
} from "./giftCards";

class MemoryStore implements GiftCardStore {
  cards: GiftCard[] = [];
  async add(card: GiftCard) {
    this.cards.push(card);
  }
  async find(code: string) {
    return this.cards.find((c) => c.code === code);
  }
  async update(card: GiftCard) {
    const i = this.cards.findIndex((c) => c.code === card.code);
    this.cards[i] = card;
  }
}

class FakeSms implements SmsSender {
  sent: { to: string; text: string }[] = [];
  async send(to: string, text: string) {
    this.sent.push({ to, text });
  }
}

describe("gift cards", () => {
  it("creates a card with an 8-character code", async () => {
    const store = new MemoryStore();
    const card = await createGiftCard(50000, "07501234567", store, new FakeSms());
    expect(card.code).toHaveLength(8);
    expect(store.cards).toHaveLength(1);
  });

  it("sends the code by SMS", async () => {
    const sms = new FakeSms();
    const card = await createGiftCard(50000, "07501234567", new MemoryStore(), sms);
    expect(sms.sent[0].text).toContain(card.code);
  });

  it("uses the gift card at checkout", async () => {
    const store = new MemoryStore();
    store.cards.push({ code: "K7P2XM9Q", balanceIqd: 50000, expiresAt: "2027-12-31", phone: "0750" });

    const toPay = await redeemGiftCard("k7p2xm9q", 30000, store, new Date("2026-12-20"));

    expect(toPay).toBe(0);
    expect(store.cards[0].balanceIqd).toBe(0); // card is used
  });

  it("rejects an unknown code", async () => {
    await expect(redeemGiftCard("NOPE1234", 30000, new MemoryStore())).rejects.toThrow(GiftCardError);
  });

  it("rejects an expired card", async () => {
    const store = new MemoryStore();
    store.cards.push({ code: "K7P2XM9Q", balanceIqd: 50000, expiresAt: "2020-01-01", phone: "0750" });
    await expect(redeemGiftCard("K7P2XM9Q", 30000, store)).rejects.toThrow(GiftCardError);
  });
});
