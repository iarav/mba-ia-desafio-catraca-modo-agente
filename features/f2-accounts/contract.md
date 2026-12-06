# Contract — f2-accounts

## Pré-requisitos de ambiente

`make up` (seed carrega organizadores A/B e participante). Credenciais no README.

## Itens verificáveis

1. **Papéis** — visitante navega a vitrine sem login; participante cria conta, entra e sai; organizador não se cadastra pelo produto (contas da seed). **(R13)**
2. **Isolamento de organizador** — como organizador A, `GET /organizer` lista só os eventos de A; como B, a lista não mostra eventos de A. **(R13, XF-e1)**
3. **URL direta protegida** — `GET /organizer/events/:id` de um evento de outro organizador (ou como participante/deslogado) não exibe nome, números ou ingressos. **(R13, XF-e1)**
4. **Compra vinculada à conta** — o ingresso comprado na vitrine aparece em `GET /my-tickets` do participante logado (evento, status, código). **(XF-e3)**

## Mapeamento PRD → item

| Critério | Item |
|---|---|
| F2.A1 | 1 |
| F2.A2 | 2, 3 |
| XF-e1 | 2, 3 |
| XF-e3 | 4 (efetivado em F4) |
