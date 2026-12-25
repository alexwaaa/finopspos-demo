#!/usr/bin/env bun
/**
 * carga-loja-jogos.ts
 *
 * Carga fictícia de uma loja de jogos, direto no Postgres (DATABASE_URL),
 * na forma de eventos históricos, como o seed de demonstração faz.
 *
 * - Formas de pagamento, produtos e clientes (pessoas físicas, dados inventados).
 * - Vendas de 01/09/2026 a 24/12/2026, só em dias úteis, cerca de 25 por dia.
 * - Tudo fica na conta do único usuário da base (ou na de CARGA_USER_EMAIL).
 * - Os dados são sempre os mesmos a cada execução (sorteio com semente fixa).
 *
 * Uso (em apps/web):
 *   bun scripts/carga-loja-jogos.ts               só carrega se a conta estiver vazia
 *   bun scripts/carga-loja-jogos.ts --substituir  apaga antes os dados da conta,
 *                                                 se forem poucos (até 50 eventos)
 */

import { EventStore } from "@finopenpos/event-sourcing";
import { Pool } from "pg";
import type { CustomerEvent } from "../src/lib/es/customers";
import type { OrderEvent } from "../src/lib/es/orders";
import type { PaymentMethodEvent } from "../src/lib/es/payment-methods";
import type { ProductEvent } from "../src/lib/es/products";
import type { TransactionEvent } from "../src/lib/es/transactions";

const STREAM = {
	product: "product",
	customer: "customer",
	order: "order",
	transaction: "transaction",
	paymentMethod: "payment_method",
} as const;

const LIMITE_SUBSTITUIR = 50;

// ── Sorteio com semente fixa ────────────────────────────────────────────────
function mulberry32(seed: number) {
	let a = seed;
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
const rnd = mulberry32(20260901);
const int = (min: number, max: number) =>
	Math.floor(rnd() * (max - min + 1)) + min;
const pick = <T>(list: readonly T[]): T => list[int(0, list.length - 1)];
function weighted<T>(items: readonly { value: T; weight: number }[]): T {
	const total = items.reduce((s, i) => s + i.weight, 0);
	let r = rnd() * total;
	for (const item of items) {
		r -= item.weight;
		if (r <= 0) return item.value;
	}
	return items[items.length - 1].value;
}

// ── Catálogo ────────────────────────────────────────────────────────────────
// Preços em centavos, aproximados aos de mercado. `peso` = saída relativa;
// `maxQtd` = quantidade máxima por venda.
interface Item {
	name: string;
	description: string;
	price: number;
	stock: number;
	category: string;
	peso: number;
	maxQtd: number;
}

const TABULEIRO = "Jogos de tabuleiro";
const CARTAS = "Jogos de cartas";
const TCG = "Card games (TCG)";
const RPG = "RPG";
const ACESSORIOS = "Acessórios";
const CLASSICOS = "Clássicos e família";

const CATALOGO: Item[] = [
	// Tabuleiro moderno
	{
		name: "Catan",
		description: "Jogo de estratégia e negociação, 3 a 4 jogadores",
		price: 29990,
		stock: 14,
		category: TABULEIRO,
		peso: 5,
		maxQtd: 1,
	},
	{
		name: "Ticket to Ride",
		description: "Jogo de rotas de trem, 2 a 5 jogadores",
		price: 34990,
		stock: 9,
		category: TABULEIRO,
		peso: 4,
		maxQtd: 1,
	},
	{
		name: "Azul",
		description: "Jogo abstrato de azulejos, 2 a 4 jogadores",
		price: 26990,
		stock: 11,
		category: TABULEIRO,
		peso: 4,
		maxQtd: 1,
	},
	{
		name: "Carcassonne",
		description: "Jogo de colocação de peças, 2 a 5 jogadores",
		price: 22990,
		stock: 12,
		category: TABULEIRO,
		peso: 4,
		maxQtd: 1,
	},
	{
		name: "Dixit",
		description: "Jogo de imaginação e cartas ilustradas, 3 a 6 jogadores",
		price: 24990,
		stock: 10,
		category: TABULEIRO,
		peso: 4,
		maxQtd: 1,
	},
	{
		name: "Splendor",
		description: "Jogo de coleção de gemas, 2 a 4 jogadores",
		price: 24990,
		stock: 8,
		category: TABULEIRO,
		peso: 3,
		maxQtd: 1,
	},
	{
		name: "7 Wonders",
		description: "Jogo de civilizações com seleção de cartas, 3 a 7 jogadores",
		price: 39990,
		stock: 6,
		category: TABULEIRO,
		peso: 2,
		maxQtd: 1,
	},
	{
		name: "Pandemic",
		description: "Jogo cooperativo de combate a epidemias, 2 a 4 jogadores",
		price: 29990,
		stock: 7,
		category: TABULEIRO,
		peso: 3,
		maxQtd: 1,
	},
	{
		name: "Terraforming Mars",
		description: "Jogo de estratégia sobre a colonização de Marte",
		price: 44990,
		stock: 5,
		category: TABULEIRO,
		peso: 2,
		maxQtd: 1,
	},
	{
		name: "Wingspan",
		description: "Jogo de coleção de aves, 1 a 5 jogadores",
		price: 44990,
		stock: 4,
		category: TABULEIRO,
		peso: 2,
		maxQtd: 1,
	},
	{
		name: "Zombicide 2ª Edição",
		description: "Jogo cooperativo de miniaturas, 1 a 6 jogadores",
		price: 59990,
		stock: 3,
		category: TABULEIRO,
		peso: 1,
		maxQtd: 1,
	},
	{
		name: "Código Secreto",
		description: "Jogo de palavras em equipes, 2 a 8 jogadores",
		price: 13990,
		stock: 15,
		category: TABULEIRO,
		peso: 5,
		maxQtd: 1,
	},

	// Cartas e festa
	{
		name: "Coup",
		description: "Jogo de blefe e intriga, 2 a 6 jogadores",
		price: 8990,
		stock: 28,
		category: CARTAS,
		peso: 9,
		maxQtd: 2,
	},
	{
		name: "The Resistance",
		description: "Jogo de dedução social, 5 a 10 jogadores",
		price: 9990,
		stock: 12,
		category: CARTAS,
		peso: 4,
		maxQtd: 1,
	},
	{
		name: "Love Letter",
		description: "Jogo rápido de dedução, 2 a 6 jogadores",
		price: 6990,
		stock: 16,
		category: CARTAS,
		peso: 5,
		maxQtd: 2,
	},
	{
		name: "Sushi Go!",
		description: "Jogo de seleção de cartas, 2 a 5 jogadores",
		price: 7990,
		stock: 14,
		category: CARTAS,
		peso: 5,
		maxQtd: 2,
	},
	{
		name: "Dobble",
		description: "Jogo de observação e reflexo, 2 a 8 jogadores",
		price: 8990,
		stock: 22,
		category: CARTAS,
		peso: 8,
		maxQtd: 2,
	},
	{
		name: "Exploding Kittens",
		description: "Jogo de cartas de humor e sorte, 2 a 5 jogadores",
		price: 11990,
		stock: 13,
		category: CARTAS,
		peso: 5,
		maxQtd: 1,
	},
	{
		name: "Bandido",
		description: "Jogo cooperativo de cartas, 1 a 4 jogadores",
		price: 5990,
		stock: 18,
		category: CARTAS,
		peso: 4,
		maxQtd: 2,
	},
	{
		name: "Black Stories",
		description: "Jogo de enigmas e histórias de mistério",
		price: 4990,
		stock: 20,
		category: CARTAS,
		peso: 5,
		maxQtd: 2,
	},
	{
		name: "Uno",
		description: "Jogo de cartas clássico, 2 a 10 jogadores",
		price: 2490,
		stock: 60,
		category: CARTAS,
		peso: 12,
		maxQtd: 3,
	},
	{
		name: "Baralho Copag 139",
		description: "Baralho tradicional de 54 cartas",
		price: 1990,
		stock: 80,
		category: CARTAS,
		peso: 10,
		maxQtd: 4,
	},

	// TCG
	{
		name: "Booster Pokémon TCG",
		description: "Pacote avulso com 6 cartas",
		price: 2490,
		stock: 400,
		category: TCG,
		peso: 40,
		maxQtd: 10,
	},
	{
		name: "Blister Triplo Pokémon TCG",
		description: "3 boosters e carta promocional",
		price: 7990,
		stock: 45,
		category: TCG,
		peso: 10,
		maxQtd: 2,
	},
	{
		name: "Deck de Batalha Pokémon TCG",
		description: "Baralho pronto de 60 cartas",
		price: 9990,
		stock: 24,
		category: TCG,
		peso: 6,
		maxQtd: 2,
	},
	{
		name: "Lata Pokémon TCG",
		description: "Lata colecionável com boosters e carta promocional",
		price: 13990,
		stock: 18,
		category: TCG,
		peso: 5,
		maxQtd: 1,
	},
	{
		name: "Coleção Treinador Avançado Pokémon TCG",
		description: "Caixa com boosters, sleeves e acessórios",
		price: 39990,
		stock: 8,
		category: TCG,
		peso: 2,
		maxQtd: 1,
	},
	{
		name: "Booster Magic: The Gathering",
		description: "Booster de jogo avulso com 14 cartas",
		price: 3490,
		stock: 300,
		category: TCG,
		peso: 28,
		maxQtd: 8,
	},
	{
		name: "Deck Commander Magic: The Gathering",
		description: "Baralho pronto de 100 cartas",
		price: 32990,
		stock: 10,
		category: TCG,
		peso: 3,
		maxQtd: 1,
	},
	{
		name: "Bundle Magic: The Gathering",
		description: "Caixa com boosters, terrenos e dado",
		price: 34990,
		stock: 6,
		category: TCG,
		peso: 2,
		maxQtd: 1,
	},
	{
		name: "Booster Yu-Gi-Oh!",
		description: "Pacote avulso com 9 cartas",
		price: 1990,
		stock: 180,
		category: TCG,
		peso: 12,
		maxQtd: 8,
	},
	{
		name: "Deck Estrutural Yu-Gi-Oh!",
		description: "Baralho pronto para jogar",
		price: 8990,
		stock: 14,
		category: TCG,
		peso: 3,
		maxQtd: 1,
	},
	{
		name: "Booster One Piece Card Game",
		description: "Pacote avulso com 12 cartas",
		price: 2990,
		stock: 150,
		category: TCG,
		peso: 10,
		maxQtd: 6,
	},
	{
		name: "Booster Disney Lorcana",
		description: "Pacote avulso com 12 cartas",
		price: 3490,
		stock: 120,
		category: TCG,
		peso: 7,
		maxQtd: 6,
	},

	// RPG
	{
		name: "D&D Livro do Jogador",
		description: "Livro básico de Dungeons & Dragons 5ª edição",
		price: 29990,
		stock: 6,
		category: RPG,
		peso: 2,
		maxQtd: 1,
	},
	{
		name: "Tormenta20 Livro Básico",
		description: "Livro básico do RPG nacional Tormenta20",
		price: 24990,
		stock: 5,
		category: RPG,
		peso: 2,
		maxQtd: 1,
	},
	{
		name: "Kit de Dados RPG (7 peças)",
		description: "Conjunto de dados poliédricos",
		price: 2990,
		stock: 70,
		category: RPG,
		peso: 10,
		maxQtd: 3,
	},
	{
		name: "Escudo do Mestre",
		description: "Divisória com tabelas de referência",
		price: 9990,
		stock: 8,
		category: RPG,
		peso: 2,
		maxQtd: 1,
	},

	// Acessórios
	{
		name: "Sleeves Padrão (100 unidades)",
		description: "Protetores de cartas tamanho padrão",
		price: 3990,
		stock: 140,
		category: ACESSORIOS,
		peso: 18,
		maxQtd: 4,
	},
	{
		name: "Deck Box",
		description: "Caixa para 100 cartas com sleeves",
		price: 3490,
		stock: 60,
		category: ACESSORIOS,
		peso: 9,
		maxQtd: 2,
	},
	{
		name: "Playmat",
		description: "Tapete de jogo de neoprene",
		price: 11990,
		stock: 18,
		category: ACESSORIOS,
		peso: 4,
		maxQtd: 1,
	},
	{
		name: "Fichário 9 Bolsos",
		description: "Pasta para 360 cartas",
		price: 5990,
		stock: 30,
		category: ACESSORIOS,
		peso: 6,
		maxQtd: 1,
	},
	{
		name: "Toploader (25 unidades)",
		description: "Protetores rígidos para cartas",
		price: 2990,
		stock: 50,
		category: ACESSORIOS,
		peso: 6,
		maxQtd: 3,
	},

	// Clássicos e família
	{
		name: "Perfil 8",
		description: "Jogo de perguntas e dicas, 2 a 6 jogadores",
		price: 14990,
		stock: 20,
		category: CLASSICOS,
		peso: 9,
		maxQtd: 1,
	},
	{
		name: "War",
		description: "Jogo de estratégia clássico, 3 a 6 jogadores",
		price: 13990,
		stock: 12,
		category: CLASSICOS,
		peso: 5,
		maxQtd: 1,
	},
	{
		name: "Banco Imobiliário",
		description: "Jogo de compra e venda de propriedades",
		price: 14990,
		stock: 13,
		category: CLASSICOS,
		peso: 5,
		maxQtd: 1,
	},
	{
		name: "Detetive",
		description: "Jogo de investigação, 3 a 8 jogadores",
		price: 11990,
		stock: 11,
		category: CLASSICOS,
		peso: 4,
		maxQtd: 1,
	},
	{
		name: "Imagem & Ação 2",
		description: "Jogo de desenho e mímica em equipes",
		price: 12990,
		stock: 12,
		category: CLASSICOS,
		peso: 5,
		maxQtd: 1,
	},
	{
		name: "Jogo da Vida",
		description: "Jogo de tabuleiro para a família",
		price: 13990,
		stock: 9,
		category: CLASSICOS,
		peso: 3,
		maxQtd: 1,
	},
	{
		name: "Dominó",
		description: "Jogo de 28 peças em estojo",
		price: 3990,
		stock: 35,
		category: CLASSICOS,
		peso: 5,
		maxQtd: 2,
	},
	{
		name: "Xadrez",
		description: "Tabuleiro dobrável com peças",
		price: 8990,
		stock: 14,
		category: CLASSICOS,
		peso: 3,
		maxQtd: 1,
	},
	{
		name: "Cubo Mágico 3x3",
		description: "Cubo de giro rápido",
		price: 4990,
		stock: 40,
		category: CLASSICOS,
		peso: 7,
		maxQtd: 2,
	},
	{
		name: "Quebra-cabeça 1000 Peças",
		description: "Quebra-cabeça de paisagem",
		price: 7990,
		stock: 16,
		category: CLASSICOS,
		peso: 4,
		maxQtd: 1,
	},
];

// ── Clientes (pessoas físicas, dados inventados) ────────────────────────────
const NOMES = [
	"Ana",
	"Maria",
	"Juliana",
	"Fernanda",
	"Camila",
	"Beatriz",
	"Larissa",
	"Patrícia",
	"Aline",
	"Bruna",
	"Carolina",
	"Mariana",
	"Letícia",
	"Amanda",
	"Gabriela",
	"Rafaela",
	"Vanessa",
	"Débora",
	"Isabela",
	"Natália",
	"Renata",
	"Tatiane",
	"Luana",
	"Priscila",
	"João",
	"José",
	"Pedro",
	"Lucas",
	"Gabriel",
	"Rafael",
	"Mateus",
	"Felipe",
	"Bruno",
	"Gustavo",
	"Thiago",
	"Rodrigo",
	"Marcelo",
	"Leonardo",
	"Diego",
	"Carlos",
	"Daniel",
	"Eduardo",
	"Vinícius",
	"André",
	"Ricardo",
	"Paulo",
	"Fábio",
	"Leandro",
	"Guilherme",
	"Henrique",
	"Caio",
	"Igor",
	"Murilo",
	"Samuel",
	"Antônio",
	"Francisco",
];
const SOBRENOMES = [
	"Silva",
	"Santos",
	"Oliveira",
	"Souza",
	"Rodrigues",
	"Ferreira",
	"Alves",
	"Pereira",
	"Lima",
	"Gomes",
	"Costa",
	"Ribeiro",
	"Martins",
	"Carvalho",
	"Almeida",
	"Lopes",
	"Soares",
	"Fernandes",
	"Vieira",
	"Barbosa",
	"Rocha",
	"Dias",
	"Nascimento",
	"Andrade",
	"Moreira",
	"Nunes",
	"Marques",
	"Machado",
	"Mendes",
	"Freitas",
	"Cardoso",
	"Ramos",
	"Araújo",
	"Teixeira",
	"Correia",
	"Moura",
	"Batista",
	"Campos",
	"Pinto",
	"Cavalcanti",
];
const DDDS = ["11", "11", "11", "11", "13", "19", "21", "31", "41", "51"];
const TOTAL_CLIENTES = 180;

const semAcento = (s: string) =>
	s
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase();

// ── Calendário ──────────────────────────────────────────────────────────────
// Datas em horário de Brasília (UTC-3, sem horário de verão).
const brt = (y: number, m: number, d: number, h = 0, min = 0, s = 0) =>
	new Date(Date.UTC(y, m - 1, d, h + 3, min, s));

const FERIADOS = new Set([
	"2026-09-07",
	"2026-10-12",
	"2026-11-02",
	"2026-11-20",
	"2026-12-25",
]);
const INICIO = { y: 2026, m: 9, d: 1 };
const FIM = { y: 2026, m: 12, d: 24 };

function diasUteis(): { y: number; m: number; d: number; dow: number }[] {
	const dias: { y: number; m: number; d: number; dow: number }[] = [];
	const cursor = new Date(Date.UTC(INICIO.y, INICIO.m - 1, INICIO.d));
	const fim = new Date(Date.UTC(FIM.y, FIM.m - 1, FIM.d));
	while (cursor <= fim) {
		const dow = cursor.getUTCDay();
		const iso = cursor.toISOString().slice(0, 10);
		if (dow >= 1 && dow <= 5 && !FERIADOS.has(iso)) {
			dias.push({
				y: cursor.getUTCFullYear(),
				m: cursor.getUTCMonth() + 1,
				d: cursor.getUTCDate(),
				dow,
			});
		}
		cursor.setUTCDate(cursor.getUTCDate() + 1);
	}
	return dias;
}

function vendasDoDia(dia: { m: number; d: number; dow: number }): number {
	let fator = 1;
	if (dia.dow === 1) fator *= 0.9; // segunda mais fraca
	if (dia.dow === 5) fator *= 1.12; // sexta mais forte
	if ([5, 6, 20, 21].includes(dia.d)) fator *= 1.08; // dias de pagamento
	if (dia.m === 11 && dia.d === 27) fator *= 1.6; // Black Friday
	if (dia.m === 12) fator *= 1 + Math.min(dia.d, 23) * 0.012; // Natal
	return Math.max(15, Math.round((int(20, 29) + rnd()) * fator));
}

// ── Carga ───────────────────────────────────────────────────────────────────
async function main() {
	const databaseUrl = process.env.DATABASE_URL;
	if (!databaseUrl) {
		throw new Error("DATABASE_URL não definida: a carga é só para o Postgres.");
	}
	const substituir = process.argv.includes("--substituir");

	const pool = new Pool({ connectionString: databaseUrl });
	const client = await pool.connect();
	try {
		// Conta que recebe a carga
		const email = process.env.CARGA_USER_EMAIL;
		const users = email
			? await client.query('SELECT id, name FROM "user" WHERE email = $1', [
					email,
				])
			: await client.query('SELECT id, name FROM "user"');
		if (users.rows.length !== 1) {
			throw new Error(
				`Esperava exatamente 1 conta para receber a carga e encontrei ${users.rows.length}. ` +
					"Defina CARGA_USER_EMAIL com o e-mail da conta.",
			);
		}
		const userUid: string = users.rows[0].id;

		const existentes = Number(
			(
				await client.query(
					"SELECT count(*) AS n FROM events WHERE user_uid = $1",
					[userUid],
				)
			).rows[0].n,
		);

		await client.query("BEGIN");

		if (existentes > 0) {
			if (!substituir) {
				throw new Error(
					`A conta já tem ${existentes} eventos. Nada foi carregado. Use --substituir para apagar antes (até ${LIMITE_SUBSTITUIR} eventos).`,
				);
			}
			if (existentes > LIMITE_SUBSTITUIR) {
				throw new Error(
					`A conta tem ${existentes} eventos, mais que o limite de ${LIMITE_SUBSTITUIR} do --substituir. Nada foi apagado nem carregado.`,
				);
			}
			await client.query("DELETE FROM events WHERE user_uid = $1", [userUid]);
			console.log(`Apagados ${existentes} eventos anteriores da conta.`);
		}

		const store = new EventStore({
			query: <T>(sql: string, params?: unknown[]) =>
				client.query(sql, params) as unknown as Promise<{ rows: T[] }>,
		});

		// Ids de stream são globais por tipo; esta carga é a única escritora.
		const proximo: Record<string, number> = {};
		for (const tipo of Object.values(STREAM)) {
			proximo[tipo] = await store.nextStreamId(tipo);
		}
		const novoId = (tipo: string) => proximo[tipo]++;

		// Formas de pagamento
		const abertura = brt(2026, 8, 17, 9);
		const pagamentos: { id: number; weight: number }[] = [];
		for (const [name, weight] of [
			["Pix", 42],
			["Cartão de crédito", 30],
			["Cartão de débito", 18],
			["Dinheiro", 10],
		] as const) {
			const id = novoId(STREAM.paymentMethod);
			await store.append<PaymentMethodEvent>({
				streamType: STREAM.paymentMethod,
				streamId: id,
				expectedVersion: 0,
				userUid,
				occurredAt: abertura,
				events: [{ type: "PaymentMethodCreated", data: { name } }],
			});
			pagamentos.push({ id, weight });
		}

		// Produtos
		const produtos: (Item & { id: number })[] = [];
		for (const [i, item] of CATALOGO.entries()) {
			const id = novoId(STREAM.product);
			await store.append<ProductEvent>({
				streamType: STREAM.product,
				streamId: id,
				expectedVersion: 0,
				userUid,
				occurredAt: brt(2026, 8, 18 + (i % 10), 10 + (i % 8), (i * 7) % 60),
				events: [
					{
						type: "ProductCreated",
						data: {
							name: item.name,
							description: item.description,
							price: item.price,
							in_stock: item.stock,
							category: item.category,
							unit_of_measure: "UN",
						},
					},
				],
			});
			produtos.push({ ...item, id });
		}

		// Clientes: 60% já existiam antes de setembro; os demais chegam no período.
		const dias = diasUteis();
		const usados = new Set<string>();
		const clientes: { id: number; desde: Date; afinidade: number }[] = [];
		for (let i = 0; i < TOTAL_CLIENTES; i++) {
			let nome = "";
			let chave = "";
			do {
				const sobrenomes =
					rnd() < 0.55
						? [pick(SOBRENOMES), pick(SOBRENOMES)]
						: [pick(SOBRENOMES)];
				if (sobrenomes[0] === sobrenomes[1]) sobrenomes.pop();
				nome = `${pick(NOMES)} ${sobrenomes.join(" ")}`;
				chave = semAcento(nome).replace(/ /g, ".");
			} while (usados.has(chave));
			usados.add(chave);

			let desde: Date;
			if (i < TOTAL_CLIENTES * 0.6) {
				desde = brt(2026, int(6, 8), int(1, 28), int(10, 19), int(0, 59));
			} else {
				const dia = pick(dias);
				desde = brt(dia.y, dia.m, dia.d, int(10, 12), int(0, 59));
			}

			const id = novoId(STREAM.customer);
			await store.append<CustomerEvent>({
				streamType: STREAM.customer,
				streamId: id,
				expectedVersion: 0,
				userUid,
				occurredAt: desde,
				events: [
					{
						type: "CustomerCreated",
						data: {
							name: nome,
							email: `${chave}@example.com`,
							phone: `(${pick(DDDS)}) 90000-${String(int(0, 9999)).padStart(4, "0")}`,
							status: rnd() < 0.94 ? "active" : "inactive",
						},
					},
				],
			});
			// Poucos clientes frequentes, muitos ocasionais.
			clientes.push({
				id,
				desde,
				afinidade: 1 / (1 + i * 0.06) + rnd() * 0.15,
			});
		}

		// Vendas
		let vendas = 0;
		let faturamento = 0;
		const pesosProdutos = produtos.map((p) => ({ value: p, weight: p.peso }));
		for (const dia of dias) {
			const total = vendasDoDia(dia);
			const horarios = Array.from({ length: total }, () =>
				int(10 * 3600, 20 * 3600 - 1),
			).sort((a, b) => a - b);
			for (const segundos of horarios) {
				const quando = brt(dia.y, dia.m, dia.d, 0, 0, segundos);
				const elegiveis = clientes
					.filter((c) => c.desde <= quando)
					.map((c) => ({ value: c, weight: c.afinidade }));
				const cliente = weighted(elegiveis);

				const quantosItens = weighted([
					{ value: 1, weight: 55 },
					{ value: 2, weight: 30 },
					{ value: 3, weight: 11 },
					{ value: 4, weight: 4 },
				]);
				const escolhidos = new Map<
					number,
					{ product_id: number; quantity: number; price: number }
				>();
				while (escolhidos.size < quantosItens) {
					const p = weighted(pesosProdutos);
					if (escolhidos.has(p.id)) continue;
					// Quantidades altas são raras, mesmo nos boosters.
					const quantity =
						p.maxQtd === 1
							? 1
							: Math.min(
									p.maxQtd,
									1 + Math.floor(-Math.log(1 - rnd()) * (p.maxQtd / 4)),
								);
					escolhidos.set(p.id, { product_id: p.id, quantity, price: p.price });
				}
				const items = [...escolhidos.values()];
				const totalAmount = items.reduce(
					(s, it) => s + it.price * it.quantity,
					0,
				);
				const status = weighted([
					{ value: "completed", weight: 96 },
					{ value: "pending", weight: 2.5 },
					{ value: "cancelled", weight: 1.5 },
				]);

				const orderId = novoId(STREAM.order);
				await store.append<OrderEvent>({
					streamType: STREAM.order,
					streamId: orderId,
					expectedVersion: 0,
					userUid,
					occurredAt: quando,
					events: [
						{
							type: "OrderPlaced",
							data: {
								customer_id: cliente.id,
								total_amount: totalAmount,
								status,
								items,
							},
						},
					],
				});

				if (status === "completed") {
					await store.append<TransactionEvent>({
						streamType: STREAM.transaction,
						streamId: novoId(STREAM.transaction),
						expectedVersion: 0,
						userUid,
						occurredAt: quando,
						events: [
							{
								type: "TransactionRecorded",
								data: {
									description: `Pagamento do pedido #${orderId}`,
									order_id: orderId,
									payment_method_id: weighted(
										pagamentos.map((p) => ({ value: p.id, weight: p.weight })),
									),
									amount: totalAmount,
									type: "income",
									category: "selling",
									status: "completed",
								},
							},
						],
					});
					faturamento += totalAmount;
				}
				vendas++;
			}
		}

		await client.query("COMMIT");

		const reais = (faturamento / 100).toLocaleString("pt-BR", {
			style: "currency",
			currency: "BRL",
		});
		console.log(
			`Carga concluída na conta "${users.rows[0].name}": ${pagamentos.length} formas de pagamento, ` +
				`${produtos.length} produtos, ${clientes.length} clientes, ${vendas} vendas em ${dias.length} dias úteis ` +
				`(média de ${(vendas / dias.length).toFixed(1)} por dia), faturamento concluído de ${reais}.`,
		);
	} catch (err) {
		await client.query("ROLLBACK").catch(() => {});
		throw err;
	} finally {
		client.release();
		await pool.end();
	}
}

main().catch((err) => {
	console.error(
		`Carga não realizada: ${err instanceof Error ? err.message : err}`,
	);
	process.exit(1);
});
