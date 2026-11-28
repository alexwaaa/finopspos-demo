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
