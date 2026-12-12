import { next } from "@vercel/functions";
import { enforceGuestGate } from "./lib/guest-gate.ts";

/**
 * Roda em todo pedido, inclusive JS, CSS e imagens.
 * Sem matcher de propósito: excluir arquivo estático entregaria o bundle
 * com a senha do Wi-Fi para quem ainda não entrou.
 */
export const config = {
  runtime: "nodejs",
};

export default function middleware(request: Request): Promise<Response> {
  return enforceGuestGate(request, {
    guestPassword: process.env.GUEST_PASSWORD,
    sessionSecret: process.env.SESSION_SECRET,
    continueRequest: () => next(),
  });
}
