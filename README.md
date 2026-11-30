# Albion Potion Crafting Calculator

Calculateur de rentabilité des potions d'Albion Online : une app web locale en TypeScript (Svelte + Vite).

## Utilisation

```sh
npm install
npm run dev              # http://localhost:5173
npm run update-recipes   # après une mise à jour du jeu : régénère src/data/recipes.json
npm test && npm run check
npm run build            # site statique dans dist/, à servir avec n'importe quel serveur web
```

## Fonctionnalités

- Tableau de toutes les potions et enchantements, triable : vente nette, coût, profit, marge, profit avec focus, silver par point de focus, volume vendu par jour, âge des prix
- Prix rafraîchis automatiquement (intervalle réglable)
- Achat des ingrédients en direct ou par ordre d'achat, vente par ordre de vente ou en vente directe (taxe premium ou non, frais d'ordre de 2,5 %)
- Détail d'une potion : prix des ingrédients dans ta ville et ville la moins chère, prix manuels, matrice des 4 scénarios achat/vente, prix de la potion par ville, planificateur de lots, historique des prix et des volumes sur 30 jours
- Onglet Artefacts : prix les moins chers sur les villes et les antres de contrebandiers, division des tiers supérieurs (T7 → 2 T5 → 4 T3), meilleures sources de restes d'animaux rares, extraits arcaniques à fabriquer ou à acheter
- Taux de retour calculé depuis les bonus (ville, bonus du jour, focus), coût du focus depuis tes spécialisations
- Réglages enregistrés dans le navigateur

## Sources des données

- Prix : [Albion Online Data Project](https://www.albion-online-data.com/)
- Recettes et noms : [ao-data/ao-bin-dumps](https://github.com/ao-data/ao-bin-dumps)
- Icônes : [service de rendu d'Albion Online](https://wiki.albiononline.com/wiki/API:Render_service)

![Aperçu](./assets/screenshot.png)

## Structure

```
scripts/update-recipes.ts   génère src/data/recipes.json depuis ao-bin-dumps
src/lib/calc.ts             calculs purs (retour, focus, taxes, coût), testés dans calc.test.ts
src/lib/api.ts              appels à l'API Albion Data
src/lib/state.svelte.ts     réglages, prix du marché, analyse d'une recette
src/components/             tableau, détail, réglages, graphique
archive/legacy.tar.gz       ancienne version Python/NiceGUI et export du Google Sheet
```
