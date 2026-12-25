import { EventStore, type Querier } from "@finopenpos/event-sourcing";
import * as dbModule from "@/lib/db";

/**
 * Event store da aplicação, ligado ao mesmo banco do restante do app:
 * o PGlite embutido ou, com `DATABASE_URL`, o pool do Postgres. A resolução
 * acontece a cada chamada para respeitar mocks de módulo nos testes (cada
 * arquivo de teste injeta sua instância de `pglite`).
 *
 * `onAppended` encaminha cada append ao dispatcher de addons (assinaturas
 * de eventos de domínio) — import dinâmico e chamada lazy para evitar ciclo
 * de módulos e manter o custo zero quando não há assinaturas.
 */
export const eventStore = new EventStore(
	{
		query: <T>(sql: string, params?: unknown[]) => {
			const client = (dbModule.pglite ?? dbModule.pool) as Querier | undefined;
			if (!client) throw new Error("Banco de dados não inicializado");
			return client.query<T>(sql, params);
		},
	},
	{
		onAppended: async (events) => {
			const { dispatchAddonEvents } = await import("@/lib/addons/bootstrap");
			await dispatchAddonEvents(events);
		},
	},
);

export const STREAM = {
	product: "product",
	customer: "customer",
	order: "order",
	transaction: "transaction",
	paymentMethod: "payment_method",
} as const;

export type StreamType = (typeof STREAM)[keyof typeof STREAM];
