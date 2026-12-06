export function escapeHtml(input: string): string {
  return input.replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string),
  );
}

export function money(cents: number): string {
  return (cents / 100).toFixed(2);
}

export function statusLabel(status: string): string {
  const map: Record<string, string> = {
    pending: 'pendente',
    confirmed: 'confirmado',
    declined: 'recusado',
    cancelled: 'cancelado',
    refunded: 'estornado',
    draft: 'rascunho',
    published: 'publicado',
  };
  return map[status] ?? status;
}

export function datetimeLocal(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

const css = `
body { font-family: system-ui, -apple-system, sans-serif; margin: 2rem auto; max-width: 54rem; padding: 0 1rem; color: #1a1a1a; }
h1 { margin-bottom: .25rem; }
a { color: #0b5bd3; }
nav { margin: .75rem 0 1.5rem; display: flex; gap: 1rem; align-items: center; flex-wrap: wrap; }
nav form { display: inline; margin: 0; }
form { margin: 1rem 0; }
label { display: block; margin-top: .6rem; font-size: .9rem; color: #444; }
input, button { padding: .4rem .6rem; margin-top: .2rem; font-size: 1rem; }
button { cursor: pointer; }
ul { padding-left: 1.2rem; }
.muted { color: #666; }
.error { color: #b00020; }
.success { color: #1e7a34; }
.card { border: 1px solid #ddd; border-radius: 6px; padding: 1rem; margin: 1rem 0; }
.card strong { font-size: 1.05rem; }
`;

export function page(title: string, body: string, nav = ''): string {
  return `<!doctype html><html lang="pt-br"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(
    title,
  )} · Catraca</title><style>${css}</style></head><body><h1>Catraca</h1>${nav}${body}</body></html>`;
}

export function navFor(user: { name: string; role: string } | null): string {
  const links = [`<a href="/">Vitrine</a>`];
  if (!user) {
    links.push(`<a href="/login">Entrar</a>`, `<a href="/signup">Criar conta</a>`);
  } else {
    links.push(`<a href="/my-tickets">Meus ingressos</a>`);
    if (user.role === 'organizer') links.push(`<a href="/organizer">Área do organizador</a>`);
    links.push(
      `<form method="post" action="/logout"><button type="submit">Sair (${escapeHtml(
        user.name,
      )})</button></form>`,
    );
  }
  return `<nav>${links.join(' ')}</nav>`;
}
