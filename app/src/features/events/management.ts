export interface ManagementContext {
  eventId: string;
  checkinMessage?: string;
}

type SectionRenderer = (ctx: ManagementContext) => Promise<string>;

const sectionRenderers: SectionRenderer[] = [];

// Registro de seções da página de gestão. F1 fornece o shell; F6 (check-in) e
// F7 (painel) registram suas seções aqui — F1 não depende estaticamente delas.
export function addManagementSection(renderer: SectionRenderer): void {
  sectionRenderers.push(renderer);
}

export async function renderManagementSections(ctx: ManagementContext): Promise<string> {
  const parts: string[] = [];
  for (const renderer of sectionRenderers) parts.push(await renderer(ctx));
  return parts.join('');
}
