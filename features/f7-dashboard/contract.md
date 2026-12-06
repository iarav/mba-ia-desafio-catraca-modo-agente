# Contract — f7-dashboard

## Pré-requisitos de ambiente

`make up`. Evento publicado com ingressos em vários estados e preço alterado entre compras.

## Itens verificáveis

1. **Números do painel** — Confirmados (inclui check-ins), Pendentes, Check-ins, Vagas disponíveis, Receita (soma dos confirmados com preço vigente por compra), Estornados. **(R12)**
2. **Receita com snapshot** — após mudar o preço entre compras, a receita soma o preço de cada compra, não o preço atual. **(R03, R12)**
3. **Evento cancelado** — painel mostra Confirmados 0, Pendentes 0, Vagas 0, Receita 0 e Estornados = nº de refunded. **(R12)**
4. **Painel do evento certo** — o painel vive na página de gestão do evento e reflete só os ingressos dele. **(XF-e9)**

## Mapeamento PRD → item

| Critério | Item |
|---|---|
| F7.A1 | 1 |
| XF-e9 | 4 |
| XF-e10 | 1, 2, 3 |
