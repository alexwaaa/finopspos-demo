# Origem

Este repositório é uma cópia do [FinOpenPOS](https://github.com/JoaoHenriqueBarbosa/FinOpenPOS),
no commit `948bac8e9a9a17fdd4e1a1e95c3bf6c35dd054e6` (16/08/2026), com histórico novo.

É usado como projeto de teste da ferramenta design-in-code da Raio. O código original é
Copyright (c) 2026 FinOpenPOS, licenciado sob MIT (ver `LICENSE`, mantido sem alterações).

## Como rodar

```bash
cp apps/web/.env.example apps/web/.env   # defina BETTER_AUTH_SECRET e BETTER_AUTH_URL=http://localhost:3001
bun install
bun run dev:web
```

Acesse http://localhost:3001 e entre com a conta de demonstração (`test@example.com` / `test1234`).
O primeiro start cria o banco embutido e popula os dados de demonstração.

## Produção

Esta cópia roda em produção no Railway com um Postgres à parte:

- `Dockerfile.railway` compila e sobe a aplicação.
- Com `DATABASE_URL`, o código usa o Postgres e a base nasce vazia; sem ela, usa o PGlite embutido com os dados de demonstração (desenvolvimento).
- `BETTER_AUTH_URL` é o endereço público; `SIGNUP_DISABLED=true` fecha o cadastro.

O caminho de produção do projeto original (`Dockerfile.production`, `docker-entrypoint-prod.sh`, `compose-production.yaml` e `apps/web/scripts/prepare-prod.ts`) foi removido daqui: reescrevia o código no build e não acompanhava o código atual. O `README` e `apps/docs` ainda descrevem esse caminho; valem para o projeto original, não para esta cópia.

## Carga de demonstração (loja de jogos)

`apps/web/scripts/carga-loja-jogos.ts` grava, direto no Postgres, uma loja de jogos fictícia na conta única da base: formas de pagamento, produtos, clientes inventados e vendas de 01/09/2026 a 24/12/2026 em dias úteis. Os dados são sempre os mesmos a cada execução. Só carrega em conta vazia; `--substituir` apaga antes o que houver, até 50 eventos.
