# Pipeline BI End-to-End — SQL Server, SSAS & Power BI

> Entrepôt de données en étoile sur SQL Server, cube OLAP Analysis Services, rapports Power BI et tableau de bord web : une chaîne décisionnelle complète, de la table de faits à la visualisation.

![SQL Server](https://img.shields.io/badge/SQL_Server-2019%2B-CC2927?logo=microsoftsqlserver&logoColor=white)
![SSAS](https://img.shields.io/badge/SSAS-Multidimensional-0078D4?logo=microsoft&logoColor=white)
![Power BI](https://img.shields.io/badge/Power_BI-Dashboard-F2C811?logo=powerbi&logoColor=black)
![HTML](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?logo=chartdotjs&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

---

## Contexte & Objectif

Projet académique réalisé dans le cadre du M2 Data Science à l'**Université Claude Bernard Lyon 1** (décembre 2023). L'objectif : construire une **chaîne décisionnelle complète** autour d'un cas d'usage commercial (ventes multi-magasins), en utilisant la suite Microsoft de bout en bout.

Le projet illustre quatre compétences-clés attendues d'un Data Engineer / BI Developer :

1. **Modélisation dimensionnelle** — schéma en étoile avec une table de faits et quatre dimensions.
2. **OLAP** — cube SSAS multidimensionnel avec hiérarchies et mesures calculées MDX.
3. **Data visualisation** — rapports Power BI et tableau de bord web interactif.
4. **Livraison industrielle** — scripts SQL versionnés, documentation d'installation détaillée, architecture reproductible.

## Stack Technique

| Couche | Technologies |
|---|---|
| Base de données | SQL Server 2019 / 2022, T-SQL |
| OLAP | SQL Server Analysis Services (multidimensionnel), MDX |
| Reporting | Power BI Desktop, DAX |
| Front-end web | HTML5, CSS3, JavaScript (vanilla + jQuery), Chart.js |
| Outillage | SSMS, Visual Studio (projets SSAS), IIS |

## Architecture

```
   ┌─────────────────────┐       ┌────────────────────┐       ┌──────────────────┐
   │  Scripts T-SQL      │       │  Cube SSAS         │       │  Power BI        │
   │  (création + seed)  │  ───▶ │  CubeVentesUCBL    │  ───▶ │  (DAX, rapports) │
   │  ProjetBI_UCBL      │       │  hiérarchies + MDX │       │                  │
   └──────────┬──────────┘       └──────────┬─────────┘       └──────────────────┘
              │                             │
              │ star schema :               │
              │ FactVentes +                │
              │ DimTemps / DimProduit /     │
              │ DimClient / DimMagasin      │
              │                             │
              ▼                             ▼
   ┌────────────────────────────────────────────────────────────┐
   │  Front-end web (index.html + Chart.js)                     │
   │  KPIs, évolution du CA, répartition par catégorie, top 10  │
   └────────────────────────────────────────────────────────────┘
```

<!-- TODO: remplacer ce diagramme ASCII par un visuel PNG dans docs/images/architecture.png -->

> **Note sur le front-end** : le dashboard web consomme actuellement des données simulées (`data-service.js`) afin de permettre une démo sans déploiement SSAS. Les scripts SQL et la définition du cube sont, eux, pleinement fonctionnels sur une instance SQL Server réelle.

## Structure du projet

```
.
├── database/
│   └── scripts/
│       ├── create_database.sql       # création de la BDD ProjetBI_UCBL
│       ├── create_tables.sql         # schéma en étoile (4 dims + 1 fait)
│       └── insert_sample_data.sql    # 365 jours, 10 produits, 10 clients, 5 magasins, 1000 ventes
├── analysis-services/
│   ├── cube_definition.xml           # CubeVentesUCBL (5 mesures, 4 dims, MDX)
│   └── dimensions/
│       └── dim_temps.xml             # dimension Temps avec 2 hiérarchies
├── powerbi/
│   └── reports/
│       └── dashboard_ventes.pbix.md  # spécification du rapport Power BI
├── frontend/
│   ├── index.html                    # dashboard web
│   ├── css/styles.css
│   └── js/
│       ├── main.js                   # classe DashboardApp (filtres, pagination)
│       ├── data-service.js           # classe DataService (données simulées)
│       └── charts.js                 # classe ChartManager (4 graphiques Chart.js)
├── documentation/
│   └── guide_installation.md         # guide d'installation pas-à-pas
└── README.md
```

## Modèle de données

**Schéma en étoile** dans le schéma `dw` :

| Table | Type | Description |
|---|---|---|
| `dw.DimTemps` | Dimension | 365 jours (2023), hiérarchies Année ▸ Trimestre ▸ Mois et Année ▸ Semaine |
| `dw.DimProduit` | Dimension | Catalogue produits (catégorie, marque, prix) |
| `dw.DimClient` | Dimension | Fiche client (géographie : région ▸ ville) |
| `dw.DimMagasin` | Dimension | 5 magasins répartis en France |
| `dw.FactVentes` | Fait | Transactions (quantité, prix unitaire, remise, montants calculés `PERSISTED`) |

Le cube SSAS expose cinq mesures principales : `Quantité`, `Montant Vente`, `Montant Net`, `Nombre de Ventes`, `Prix Moyen`, enrichies de membres calculés MDX (`Evolution CA`, `Part Categorie`, `Marge Estimee`).

## Installation & Configuration

Consulter le guide complet : [`documentation/guide_installation.md`](./documentation/guide_installation.md).

### Version express

```sql
-- 1. Dans SQL Server Management Studio, exécuter dans l'ordre :
:r database/scripts/create_database.sql
:r database/scripts/create_tables.sql
:r database/scripts/insert_sample_data.sql
```

```powershell
# 2. Déployer le cube SSAS depuis Visual Studio (projet Analysis Services Multidimensional)
#    Cible : localhost / ProjetBI_UCBL_SSAS

# 3. Servir le dashboard web
cd frontend
python -m http.server 8080
# ouvrir http://localhost:8080
```

> Les chemins de fichiers dans `create_database.sql` correspondent à l'installation SQL Server par défaut (`MSSQL15.MSSQLSERVER`). Les adapter si votre instance diffère.

## Utilisation

### Requête SQL — chiffre d'affaires par catégorie

```sql
SELECT p.Categorie,
       SUM(f.MontantNet) AS CA,
       COUNT(*)          AS NbVentes
FROM   dw.FactVentes f
JOIN   dw.DimProduit p ON f.ProduitKey = p.ProduitKey
JOIN   dw.DimTemps   t ON f.DateKey    = t.DateKey
WHERE  t.Annee = 2023
GROUP BY p.Categorie
ORDER BY CA DESC;
```

### Requête MDX — montant net par catégorie (cube SSAS)

```mdx
SELECT [Measures].[Montant Net] ON COLUMNS,
       [DimProduit].[Categorie].[Categorie].MEMBERS ON ROWS
FROM   [CubeVentesUCBL]
WHERE  [DimTemps].[Annee].[2023];
```

### Dashboard web

<!-- TODO: ajouter une capture d'écran du dashboard dans docs/images/dashboard.png -->

Le dashboard présente : 4 KPIs (CA, nombre de ventes, clients actifs, panier moyen), un graphique d'évolution mensuelle, une répartition par catégorie (donut), un classement des 10 meilleurs produits, et une comparaison régionale.

## Roadmap

- [ ] Remplacer les données simulées du front-end par un vrai endpoint REST (ASP.NET ou Node) interrogeant SSAS en MDX
- [ ] Livrer un fichier `.pbix` réel (actuellement seule la spécification est fournie)
- [ ] Ajouter des captures d'écran dans `docs/images/`
- [ ] Scripter le déploiement du cube via `AMO` ou `Invoke-ASCmd`
- [ ] Ajouter un workflow GitHub Actions pour linter les scripts SQL (`sqlfluff`)
- [ ] Containeriser l'ensemble (SQL Server Linux + SSAS Azure) pour un déploiement one-click

## Auteur

**Oussema ABDELMOULA** — Ingénieur Télécommunications (ENET'COM, Tunisie) + M2 Data Science (Université Claude Bernard Lyon 1). Basé à Paris, France.

- LinkedIn : [oussema-abdelmoula](https://www.linkedin.com/in/oussema-abdelmoula/)
- GitHub : [@oussemaenet](https://github.com/oussemaenet)
- Site : [OussemaABDELMOULA.com](https://www.OussemaABDELMOULA.com)
- Email : oussema.abdelmoula@gmail.com

## Licence

Projet sous licence MIT — voir le fichier [`LICENSE`](./LICENSE).
