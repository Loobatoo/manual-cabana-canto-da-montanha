import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const COOKIE_NAME = "cabana_session";
export const WRONG_PASSWORD_DELAY_MS = 800;

const MAX_AGE_SEC = 7 * 24 * 60 * 60;
const MAX_BODY_BYTES = 4096;

export type GuestGateOptions = {
  guestPassword: string | undefined;
  sessionSecret?: string | undefined;
  now?: number;
  delayMs?: number;
  continueRequest: () => Response | Promise<Response>;
};

/**
 * Sem sessão válida, devolve a página de senha.
 * Com sessão, segue o pedido (no deploy, o arquivo estático).
 * Sem GUEST_PASSWORD, recusa tudo.
 */
export async function enforceGuestGate(
  request: Request,
  options: GuestGateOptions,
): Promise<Response> {
  const password = options.guestPassword;
  if (!password) {
    return unavailable();
  }

  const now = options.now ?? Date.now();
  const secret = options.sessionSecret || undefined;
  const token = readCookie(request.headers.get("cookie"), COOKIE_NAME);
  if (token && verifySession(token, password, secret, now)) {
    return withNoindex(await options.continueRequest());
  }

  const url = new URL(request.url);
  if (request.method === "POST") {
    const provided = await readPassword(request);
    if (passwordsMatch(provided, password)) {
      const headers = securityHeaders();
      headers.set("Location", safeNextPath(url));
      headers.append("Set-Cookie", sessionCookie(issueSession(password, secret, now)));
      return new Response(null, { status: 303, headers });
    }

    await sleep(options.delayMs ?? WRONG_PASSWORD_DELAY_MS);
    return passwordPage(url, true);
  }

  return passwordPage(url, false);
}

function passwordsMatch(provided: string, expected: string): boolean {
  const a = createHash("sha256").update(provided, "utf8").digest();
  const b = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(a, b);
}

function signingKey(password: string, sessionSecret: string | undefined): Buffer {
  // A chave sempre muda com GUEST_PASSWORD, mesmo quando SESSION_SECRET existe.
  const material = sessionSecret && sessionSecret.length > 0 ? sessionSecret : password;
  return createHmac("sha256", material).update(password, "utf8").digest();
}

function issueSession(password: string, sessionSecret: string | undefined, nowMs: number): string {
  const exp = Math.floor(nowMs / 1000) + MAX_AGE_SEC;
  const payload = `v1.${exp}`;
  const mac = createHmac("sha256", signingKey(password, sessionSecret))
    .update(payload, "utf8")
    .digest("base64url");
  return `${payload}.${mac}`;
}

function verifySession(
  token: string,
  password: string,
  sessionSecret: string | undefined,
  nowMs: number,
): boolean {
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [version, expStr, mac] = parts;
  if (version !== "v1" || !expStr || !mac || !/^[0-9]{1,16}$/.test(expStr)) return false;
  if (!/^[A-Za-z0-9_-]{20,}$/.test(mac)) return false;

  const exp = Number(expStr);
  if (!Number.isSafeInteger(exp)) return false;

  const expected = createHmac("sha256", signingKey(password, sessionSecret))
    .update(`${version}.${expStr}`, "utf8")
    .digest();
  const actual = Buffer.from(mac, "base64url");
  if (actual.length !== expected.length) return false;
  const signatureOk = timingSafeEqual(actual, expected);
  return signatureOk && nowMs < exp * 1000;
}

function sessionCookie(token: string): string {
  return `${COOKIE_NAME}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${MAX_AGE_SEC}`;
}

function readCookie(header: string | null, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const trimmed = part.trim();
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    if (trimmed.slice(0, eq) === name) return trimmed.slice(eq + 1);
  }
  return null;
}

async function readPassword(request: Request): Promise<string> {
  try {
    const declared = request.headers.get("content-length");
    if (declared !== null && Number(declared) > MAX_BODY_BYTES) return "";
    const form = await request.formData();
    const value = form.get("password");
    return typeof value === "string" ? value : "";
  } catch {
    return "";
  }
}

function safeNextPath(url: URL): string {
  const path = url.pathname;
  const safePath =
    path === "/" || /^\/(?:[A-Za-z0-9._~-]+\/)*[A-Za-z0-9._~-]+$/.test(path)
      ? path
      : "/";
  if (safePath.startsWith("//") || safePath.includes("..") || safePath.includes("\\")) {
    return "/";
  }
  if (!/^\?[A-Za-z0-9._~%=&+-]*$/.test(url.search)) return safePath;
  return safePath + url.search;
}

function securityHeaders(): Headers {
  const headers = new Headers();
  headers.set("X-Robots-Tag", "noindex, nofollow");
  headers.set("Cache-Control", "no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "no-referrer");
  headers.set("X-Frame-Options", "DENY");
  return headers;
}

function withNoindex(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function unavailable(): Response {
  const headers = securityHeaders();
  headers.set("Content-Type", "text/html; charset=utf-8");
  headers.set(
    "Content-Security-Policy",
    "default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; frame-ancestors 'none'",
  );
  return new Response(renderPage({ error: false, action: "/", unavailable: true }), {
    status: 503,
    headers,
  });
}

function passwordPage(url: URL, error: boolean): Response {
  const headers = securityHeaders();
  headers.set("Content-Type", "text/html; charset=utf-8");
  headers.set(
    "Content-Security-Policy",
    "default-src 'none'; style-src 'unsafe-inline'; img-src data:; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  );
  return new Response(renderPage({ error, action: safeNextPath(url), unavailable: false }), {
    status: 401,
    headers,
  });
}

function sleep(ms: number): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%231d3527'/%3E%3Ccircle cx='22.5' cy='9' r='3' fill='%23e9d8a6'/%3E%3Cpath d='M2 27 L9 15 L13 20 L17 11 L30 27 Z' fill='%233a5c44'/%3E%3Cpath d='M15.2 27 V18.2 H12.6 L16 11.2 L19.4 18.2 H16.8 V27 Z' fill='%231b3123'/%3E%3C/svg%3E";

function renderPage(opts: { error: boolean; action: string; unavailable: boolean }): string {
  const action = escapeHtml(opts.action);
  const alert = opts.error
    ? `<p id="senha-erro" class="error" role="alert">Senha incorreta. Tente de novo.</p>`
    : "";
  const describedBy = opts.error ? ' aria-invalid="true" aria-describedby="senha-ajuda senha-erro"' : ' aria-describedby="senha-ajuda"';
  const form = opts.unavailable
    ? `<p class="error" role="alert">O acesso a este manual não está disponível no momento.</p>`
    : `<form method="post" action="${action}" accept-charset="UTF-8">
        <label for="senha">Senha</label>
        <input id="senha" name="password" type="password" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" required autofocus${describedBy}>
        <p id="senha-ajuda" class="help">Use a senha que o anfitrião enviou.</p>
        ${alert}
        <button type="submit">Entrar</button>
      </form>`;

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#1d3527">
  <title>Manual da Cabana Canto da Montanha</title>
  <link rel="icon" href="${FAVICON}">
  <style>
    :root { color-scheme: light; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100dvh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.25rem;
      font-family: "Segoe UI", system-ui, sans-serif;
      font-size: 1rem;
      line-height: 1.5;
      color: #2b2a26;
      background:
        radial-gradient(900px 380px at 0% -10%, rgba(201, 162, 77, 0.2), transparent 55%),
        linear-gradient(180deg, #1d3527 0%, #243f30 52%, #2c4c37 100%);
    }
    main {
      width: 100%;
      max-width: 26rem;
      background: #fffcf7;
      color: #2b2a26;
      border-radius: 1.25rem;
      padding: 1.5rem 1.25rem 1.35rem;
      box-shadow: 0 18px 50px rgba(12, 24, 16, 0.28);
    }
    .eyebrow {
      margin: 0;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #7d4f30;
    }
    h1 {
      margin: 0.55rem 0 0;
      font-family: Palatino, "Iowan Old Style", Georgia, serif;
      font-weight: 500;
      font-size: 2.15rem;
      line-height: 0.95;
      color: #1d3527;
    }
    h1 span {
      display: block;
      margin-top: 0.28rem;
      font-family: Palatino, Georgia, serif;
      font-style: italic;
      font-weight: 500;
      font-size: 1.45rem;
      color: #7d4f30;
    }
    .rule {
      width: 4.5rem;
      height: 1px;
      margin: 1rem 0;
      background: #d9c48a;
    }
    .loc {
      margin: 0 0 1.1rem;
      color: #5c574e;
      font-size: 0.95rem;
    }
    label {
      display: block;
      margin-bottom: 0.4rem;
      font-weight: 700;
    }
    input {
      display: block;
      width: 100%;
      min-height: 48px;
      padding: 0.7rem 0.85rem;
      border: 1px solid #e4dfd1;
      border-radius: 0.75rem;
      background: #fff;
      color: #2b2a26;
      font: inherit;
      font-size: 1rem;
    }
    .help {
      margin: 0.55rem 0 0;
      color: #5c574e;
      font-size: 0.92rem;
    }
    .error {
      margin: 0.75rem 0 0;
      padding: 0.7rem 0.8rem;
      border-radius: 0.7rem;
      background: #f8ebe6;
      color: #8c3a2f;
      font-weight: 700;
    }
    button {
      display: block;
      width: 100%;
      min-height: 48px;
      margin-top: 0.95rem;
      border: 0;
      border-radius: 999px;
      background: #1d3527;
      color: #f6f1e4;
      font: inherit;
      font-size: 0.85rem;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      cursor: pointer;
    }
    button:hover { background: #24402f; }
    button:active { background: #17281e; }
    :focus-visible {
      outline: 2px solid #7d4f30;
      outline-offset: 3px;
    }
  </style>
</head>
<body>
  <main>
    <p class="eyebrow">Manual de boas-vindas</p>
    <h1>Cabana <span>Canto da Montanha</span></h1>
    <div class="rule"></div>
    <p class="loc">Moeda · Minas Gerais · Serra da Moeda</p>
    ${form}
  </main>
</body>
</html>
`;
}
