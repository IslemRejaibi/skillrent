/**
 * Stripe Payment Service
 * Handles payment intents, escrow, Connect payouts, and tipping.
 */
import Stripe from 'stripe';
import { logger } from '../config/logger';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', { apiVersion: '2024-04-10' as any });

export async function createPaymentIntent(amount: number, currency: string = 'eur', metadata: Record<string, string> = {}): Promise<{ clientSecret: string; paymentIntentId: string }> {
  try {
    const intent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency,
      metadata,
      automatic_payment_methods: { enabled: true },
    });
    return { clientSecret: intent.client_secret || '', paymentIntentId: intent.id };
  } catch (err) {
    logger.error('Stripe payment intent failed', { err });
    throw err;
  }
}

export async function captureEscrow(paymentIntentId: string): Promise<boolean> {
  try {
    await stripe.paymentIntents.capture(paymentIntentId);
    return true;
  } catch (err) {
    logger.error('Escrow capture failed', { err, paymentIntentId });
    return false;
  }
}

export async function refundPayment(paymentIntentId: string, amount?: number): Promise<boolean> {
  try {
    await stripe.refunds.create({
      payment_intent: paymentIntentId,
      ...(amount ? { amount: Math.round(amount * 100) } : {}),
    });
    return true;
  } catch (err) {
    logger.error('Refund failed', { err, paymentIntentId });
    return false;
  }
}

export async function createConnectAccount(email: string, country: string = 'FR'): Promise<string> {
  const account = await stripe.accounts.create({
    type: 'express',
    email,
    country,
    capabilities: { transfers: { requested: true } },
  });
  return account.id;
}

export async function createPayout(connectedAccountId: string, amount: number, currency: string = 'eur'): Promise<boolean> {
  try {
    await stripe.transfers.create({
      amount: Math.round(amount * 100),
      currency,
      destination: connectedAccountId,
    });
    return true;
  } catch (err) {
    logger.error('Payout failed', { err, connectedAccountId });
    return false;
  }
}
