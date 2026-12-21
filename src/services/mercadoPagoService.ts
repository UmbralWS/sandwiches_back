import { MercadoPagoConfig, Payment, Preference } from 'mercadopago';
import { env } from '../config/env';

function isConfiguredToken(token: string): boolean {
  return (
    Boolean(token) &&
    !token.startsWith('TEST-0000000000000000')
  );
}

function getClient(): MercadoPagoConfig | null {
  if (!isConfiguredToken(env.mercadoPago.accessToken)) {
    return null;
  }
  return new MercadoPagoConfig({
    accessToken: env.mercadoPago.accessToken,
  });
}

export interface CreatePreferenceInput {
  orderCode: string;
  title: string;
  amountToPay: number;
  customerName: string;
  customerEmail?: string | null;
}

export interface CreatePreferenceResult {
  preferenceId: string | null;
  initPoint: string | null;
  configured: boolean;
}

export async function createCheckoutPreference(
  input: CreatePreferenceInput
): Promise<CreatePreferenceResult> {
  const client = getClient();
  if (!client) {
    return {
      preferenceId: null,
      initPoint: null,
      configured: false,
    };
  }

  const preference = new Preference(client);
  const response = await preference.create({
    body: {
      external_reference: input.orderCode,
      items: [
        {
          id: input.orderCode,
          title: input.title,
          quantity: 1,
          unit_price: Number(input.amountToPay),
          currency_id: 'ARS',
        },
      ],
      payer: {
        name: input.customerName,
        email: input.customerEmail ?? undefined,
      },
      back_urls: {
        success: `${env.frontendUrl}/pedido-confirmado?code=${encodeURIComponent(input.orderCode)}&status=success`,
        pending: `${env.frontendUrl}/pedido-confirmado?code=${encodeURIComponent(input.orderCode)}&status=pending`,
        failure: `${env.frontendUrl}/pedido-confirmado?code=${encodeURIComponent(input.orderCode)}&status=failure`,
      },
      auto_return: 'approved',
      notification_url: `${env.backendUrl}/api/webhooks/mercadopago`,
    },
  });

  return {
    preferenceId: response.id ?? null,
    initPoint: response.init_point ?? response.sandbox_init_point ?? null,
    configured: true,
  };
}

export async function fetchPaymentDetails(paymentId: string) {
  const client = getClient();
  if (!client) {
    return null;
  }

  const payment = new Payment(client);
  return payment.get({ id: paymentId });
}
