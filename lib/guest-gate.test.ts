import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import middleware, { config } from "../middleware.ts";
import {
  COOKIE_NAME,
  WRONG_PASSWORD_DELAY_MS,
  enforceGuestGate,
  type GuestGateOptions,
} from "./guest-gate.ts";

const SENHA = "teste-hospede-local";
const OUTRA = "outra-senha-local";
const SEGREDO = "segredo-de-sessao-local";
const ROOT = path.resolve(import.meta.dirname, "..");
const DIST = path.join(ROOT, "dist");

type GateResult = {
  response: Response;
  continued: boolean;
};

function gate(
  pathname: string,
  init: RequestInit | undefined,
  opts: Omit<GuestGateOptions, "continueRequest" | "delayMs"> & { delayMs?: number },
): Promise<GateResult> {
  let continued = false;
  return enforceGuestGate(new Request(`https://manual.local${pathname}`, init), {
    ...opts,
    delayMs: opts.delayMs ?? 0,
    continueRequest() {
      continued = true;
      return new Response("ARQUIVO-DO-SITE", {
        status: 200,
        headers: { "content-type": "application/javascript" },
      });
    },
  }).then((response) => ({ response, continued }));
}

async function withEnv(
  env: { GUEST_PASSWORD?: string; SESSION_SECRET?: string },
  fn: () => Promise<void>,
): Promise<void> {
  const keys = ["GUEST_PASSWORD", "SESSION_SECRET"] as const;
  const previous = new Map(keys.map((key) => [key, process.env[key]]));
  for (const key of keys) {
    if (env[key] === undefined) delete process.env[key];
    else process.env[key] = env[key];
  }
  try {
    await fn();
  } finally {
    for (const key of keys) {
      const value = previous.get(key);
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

function cookiePair(response: Response): string {
  const cookies = response.headers.getSetCookie();
  assert.equal(cookies.length, 1);
  const cookie = cookies[0];
  assert.match(cookie, new RegExp(`^${COOKIE_NAME}=`));
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Path=\//);
  assert.match(cookie, /Max-Age=604800/);
  assert.doesNotMatch(cookie, /Domain=/i);
  assert.equal(cookie.includes(SENHA), false);
  assert.equal(cookie.includes(OUTRA), false);
  return cookie.split(";")[0];
}

describe("senha do hóspede", { concurrency: false }, () => {
  test("a configuração do middleware não pula arquivo estático", () => {
    assert.equal(config.runtime, "nodejs");
    assert.equal("matcher" in config, false);
  });

  test("sem cookie, o HTML pede a senha e não entrega o arquivo", async () => {
    const { response, continued } = await gate("/assets/index-abc.js", undefined, {
      guestPassword: SENHA,
    });
    assert.equal(continued, false);
    assert.equal(response.status, 401);
    assert.equal(response.headers.get("x-middleware-next"), null);
    assert.match(response.headers.get("x-robots-tag") ?? "", /noindex/);
    assert.match(response.headers.get("content-type") ?? "", /text\/html/);
    assert.equal(response.headers.get("cache-control"), "no-store");
    const html = await response.text();
    assert.equal(html.includes("ARQUIVO-DO-SITE"), false);
    assert.match(html, /<title>Manual da Cabana Canto da Montanha<\/title>/);
    assert.match(html, /lang="pt-BR"/);
    assert.equal((html.match(/type="password"/g) ?? []).length, 1);
    assert.match(html, /<button type="submit">Entrar<\/button>/);
    assert.equal(html.includes("Senha incorreta"), false);
    assert.equal(/<script/i.test(html), false);
    assert.match(html, /min-height: 48px/);
    assert.match(html, /font-size: 1rem/);
    assert.match(html, /action="\/assets\/index-abc.js"/);
  });

  test("senha errada mostra o erro, não grava cookie e não entrega o arquivo", async () => {
    const { response, continued } = await gate(
      "/",
      { method: "POST", body: new URLSearchParams({ password: "nao-e-essa" }) },
      { guestPassword: SENHA },
    );
    assert.equal(continued, false);
    assert.equal(response.status, 401);
    assert.equal(response.headers.get("set-cookie"), null);
    const html = await response.text();
    assert.match(html, /role="alert"/);
    assert.match(html, /Senha incorreta\. Tente de novo\./);
    assert.equal(html.includes("nao-e-essa"), false);
    assert.equal(html.includes("ARQUIVO-DO-SITE"), false);
  });

  test("senha de outro tamanho também falha", async () => {
    for (const password of ["", "teste", `${SENHA}-extra`, `${SENHA} `]) {
      const { continued, response } = await gate(
        "/",
        { method: "POST", body: new URLSearchParams({ password }) },
        { guestPassword: SENHA },
      );
      assert.equal(continued, false);
      assert.equal(response.status, 401);
    }
  });

  test("senha certa grava cookie assinado e a sessão reabre o arquivo", async () => {
    const login = await gate(
      "/paisagem.png",
      { method: "POST", body: new URLSearchParams({ password: SENHA }) },
      { guestPassword: SENHA, sessionSecret: SEGREDO },
    );
    assert.equal(login.continued, false);
    assert.equal(login.response.status, 303);
    assert.equal(login.response.headers.get("location"), "/paisagem.png");
    const pair = cookiePair(login.response);
    assert.match(pair, new RegExp(`^${COOKIE_NAME}=v1\\.\\d+\\.[A-Za-z0-9_-]+$`));

    const again = await gate(
      "/assets/index-abc.js",
      { headers: { cookie: `outro=1; ${pair}; tema=claro` } },
      { guestPassword: SENHA, sessionSecret: SEGREDO },
    );
    assert.equal(again.continued, true);
    assert.equal(again.response.status, 200);
    assert.equal(await again.response.text(), "ARQUIVO-DO-SITE");
    assert.match(again.response.headers.get("x-robots-tag") ?? "", /noindex/);
  });

  test("trocar a senha ou o segredo invalida a sessão", async () => {
    const login = await gate(
      "/",
      { method: "POST", body: new URLSearchParams({ password: SENHA }) },
      { guestPassword: SENHA, sessionSecret: SEGREDO },
    );
    const pair = cookiePair(login.response);

    const rotated = await gate("/assets/app.js", { headers: { cookie: pair } }, {
      guestPassword: OUTRA,
      sessionSecret: SEGREDO,
    });
    assert.equal(rotated.continued, false);
    assert.equal(rotated.response.status, 401);

    const resigned = await gate("/assets/app.js", { headers: { cookie: pair } }, {
      guestPassword: SENHA,
      sessionSecret: "outro-segredo",
    });
    assert.equal(resigned.continued, false);

    const dropped = await gate("/assets/app.js", { headers: { cookie: pair } }, {
      guestPassword: SENHA,
    });
    assert.equal(dropped.continued, false);
  });

  test("cookie adulterado ou vencido não entra", async () => {
    const now = 1_700_000_000_000;
    const login = await gate(
      "/",
      { method: "POST", body: new URLSearchParams({ password: SENHA }) },
      { guestPassword: SENHA, now },
    );
    const pair = cookiePair(login.response);
    const token = pair.slice(COOKIE_NAME.length + 1);
    const tampered = `${COOKIE_NAME}=${token.slice(0, -1)}${token.endsWith("a") ? "b" : "a"}`;

    const forged = await gate("/capa.png", { headers: { cookie: tampered } }, {
      guestPassword: SENHA,
      now,
    });
    assert.equal(forged.continued, false);

    const expired = await gate("/capa.png", { headers: { cookie: pair } }, {
      guestPassword: SENHA,
      now: now + 8 * 24 * 60 * 60 * 1000,
    });
    assert.equal(expired.continued, false);

    const stillValid = await gate("/capa.png", { headers: { cookie: pair } }, {
      guestPassword: SENHA,
      now: now + 6 * 24 * 60 * 60 * 1000,
    });
    assert.equal(stillValid.continued, true);
  });

  test("sem GUEST_PASSWORD nada é servido, nem com cookie", async () => {
    const login = await gate(
      "/",
      { method: "POST", body: new URLSearchParams({ password: SENHA }) },
      { guestPassword: SENHA },
    );
    const pair = cookiePair(login.response);

    for (const guestPassword of [undefined, ""]) {
      const { response, continued } = await gate("/paisagem.png", { headers: { cookie: pair } }, {
        guestPassword,
      });
      assert.equal(continued, false);
      assert.equal(response.status, 503);
      const html = await response.text();
      assert.match(html, /não está disponível/);
      assert.equal(html.includes("ARQUIVO-DO-SITE"), false);
      assert.equal(html.includes('type="password"'), false);
      assert.equal(response.headers.get("set-cookie"), null);
    }
  });

  test("redireciona só para um caminho do próprio site", async () => {
    const nasty = await gate(
      "/\\evil.example",
      { method: "POST", body: new URLSearchParams({ password: SENHA }) },
      { guestPassword: SENHA },
    );
    assert.equal(nasty.response.headers.get("location"), "/");

    const query = await gate(
      "/guia?quarto=1",
      { method: "POST", body: new URLSearchParams({ password: SENHA }) },
      { guestPassword: SENHA },
    );
    assert.equal(query.response.headers.get("location"), "/guia?quarto=1");
  });

  test("o middleware atrasa senha errada e não chama o arquivo", async () => {
    await withEnv({ GUEST_PASSWORD: SENHA }, async () => {
      const started = Date.now();
      const response = await middleware(
        new Request("https://manual.local/assets/index-abc.js", {
          method: "POST",
          body: new URLSearchParams({ password: "errada" }),
        }),
      );
      const elapsed = Date.now() - started;
      assert.ok(elapsed >= WRONG_PASSWORD_DELAY_MS - 80, `demorou ${elapsed}ms`);
      assert.equal(response.status, 401);
      assert.equal(response.headers.get("x-middleware-next"), null);
      assert.match(await response.text(), /Senha incorreta/);
    });
  });

  test("o middleware aceita a senha certa na hora e segue o pedido", async () => {
    await withEnv({ GUEST_PASSWORD: SENHA, SESSION_SECRET: SEGREDO }, async () => {
      const started = Date.now();
      const login = await middleware(
        new Request("https://manual.local/", {
          method: "POST",
          body: new URLSearchParams({ password: SENHA }),
        }),
      );
      assert.ok(Date.now() - started < 400);
      assert.equal(login.status, 303);
      assert.equal(login.headers.get("x-middleware-next"), null);
      const pair = cookiePair(login);

      const page = await middleware(
        new Request("https://manual.local/assets/index-abc.js", {
          headers: { cookie: pair },
        }),
      );
      assert.equal(page.status, 200);
      assert.equal(page.headers.get("x-middleware-next"), "1");
      assert.match(page.headers.get("x-robots-tag") ?? "", /noindex/);
      assert.equal(await page.text(), "");
    });
  });

  test("build: pedido direto a asset sem cookie não traz o arquivo", async () => {
    const indexPath = path.join(DIST, "index.html");
    assert.ok(existsSync(indexPath), "rode npm run build antes dos testes");
    const indexHtml = readFileSync(indexPath, "utf8");
    const linked = [...indexHtml.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((match) => match[1]);
    const font = readdirSync(path.join(DIST, "assets")).find((name) => name.endsWith(".woff2"));
    assert.ok(font);
    const paths = [
      ...new Set([...linked, `/assets/${font}`, "/paisagem.png", "/capa.png", "/favicon.svg", "/"]),
    ];
    const jsPath = paths.find((item) => item.endsWith(".js"));
    assert.ok(jsPath);
    assert.match(readFileSync(path.join(DIST, jsPath.slice(1)), "utf8"), /Wi-Fi/);

    await withEnv({ GUEST_PASSWORD: SENHA }, async () => {
      for (const assetPath of paths) {
        const denied = await asDeployed(assetPath);
        assert.equal(denied.headers.get("x-middleware-next"), null);
        assert.equal(denied.status, 401);
        assert.match(denied.headers.get("content-type") ?? "", /text\/html/);
        const body = Buffer.from(await denied.arrayBuffer());
        const file = readDist(assetPath === "/" ? "/index.html" : assetPath);
        assert.ok(file);
        assert.equal(body.equals(file.body), false);
        assert.equal(body.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), false);
        assert.equal(body.includes(Buffer.from("Wi-Fi")), false);
      }

      const source = await asDeployed("/src/content.ts");
      assert.equal(source.status, 401);
      assert.equal((await source.text()).includes("guestPassword"), false);

      const login = await asDeployed("/", {
        method: "POST",
        body: new URLSearchParams({ password: "errada" }),
      });
      assert.equal(login.status, 401);
      assert.match(await login.text(), /Senha incorreta/);

      const opened = await asDeployed("/", {
        method: "POST",
        body: new URLSearchParams({ password: SENHA }),
      });
      assert.equal(opened.status, 303);
      const pair = cookiePair(opened);

      const jsPath = paths.find((item) => item.endsWith(".js"));
      assert.ok(jsPath);
      const first = await asDeployed(jsPath, { headers: { cookie: pair } });
      const second = await asDeployed(jsPath, { headers: { cookie: pair } });
      const jsFile = readDist(jsPath);
      assert.ok(jsFile);
      assert.equal(first.status, 200);
      assert.match(first.headers.get("content-type") ?? "", /javascript/);
      assert.equal(Buffer.from(await first.arrayBuffer()).equals(jsFile.body), true);
      assert.equal(Buffer.from(await second.arrayBuffer()).equals(jsFile.body), true);
      assert.match(first.headers.get("x-robots-tag") ?? "", /noindex/);

      const png = await asDeployed("/paisagem.png", { headers: { cookie: pair } });
      const pngFile = readDist("/paisagem.png");
      assert.ok(pngFile);
      const pngBody = Buffer.from(await png.arrayBuffer());
      assert.equal(pngBody.equals(pngFile.body), true);
      assert.equal(pngBody.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])), true);
    });

    await withEnv({}, async () => {
      const blocked = await asDeployed("/paisagem.png");
      assert.equal(blocked.status, 503);
      const body = Buffer.from(await blocked.arrayBuffer());
      const pngFile = readDist("/paisagem.png");
      assert.ok(pngFile);
      assert.equal(body.equals(pngFile.body), false);
      assert.match(body.toString("utf8"), /não está disponível/);
    });
  });
});

async function asDeployed(pathname: string, init?: RequestInit): Promise<Response> {
  const response = await middleware(new Request(`https://manual.local${pathname}`, init));
  if (response.headers.get("x-middleware-next") !== "1") return response;

  const file = readDist(pathname);
  const headers = new Headers(response.headers);
  for (const key of [...headers.keys()]) {
    if (key.startsWith("x-middleware-")) headers.delete(key);
  }
  if (!file) return new Response("Not Found", { status: 404, headers });
  headers.set("content-type", file.type);
  return new Response(file.body, { status: 200, headers });
}

function readDist(pathname: string): { body: Buffer; type: string } | null {
  const rel = pathname === "/" ? "index.html" : decodeURIComponent(pathname).replace(/^\/+/, "");
  if (rel.includes("\0") || rel.includes("..")) return null;
  const file = path.resolve(DIST, rel);
  if (file !== DIST && !file.startsWith(DIST + path.sep)) return null;
  if (!existsSync(file) || !statSync(file).isFile()) return null;
  const types: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".png": "image/png",
    ".svg": "image/svg+xml",
  };
  return {
    body: readFileSync(file),
    type: types[path.extname(file)] ?? "application/octet-stream",
  };
}
