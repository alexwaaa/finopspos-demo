export async function register() {
	if (process.env.NEXT_RUNTIME === "nodejs") {
		// Boot dos addons antes de qualquer request (setup + contexto)
		const { bootAddons, seedInstalledAddons } = await import(
			"@/lib/addons/bootstrap"
		);
		await bootAddons();

		// Dados de demonstração só no banco embutido (desenvolvimento). Com
		// DATABASE_URL (produção), a base nasce vazia.
		if (!process.env.DATABASE_URL) {
			const { seed } = await import("@/lib/db/seed");
			await seed();
		}

		// Seeds dos addons (dados de referência, ex.: municípios IBGE)
		await seedInstalledAddons();
	}
}
