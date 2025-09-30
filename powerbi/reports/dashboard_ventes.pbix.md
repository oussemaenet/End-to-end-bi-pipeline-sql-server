# Rapport Power BI - Dashboard Ventes UCBL

## Description
Ce document décrit la structure et la configuration du rapport Power BI pour le projet BI UCBL.

**Note:** Le fichier `.pbix` réel doit être créé dans Power BI Desktop. Ce fichier markdown documente sa structure.

## Structure du Rapport

### Pages du Rapport

#### 1. Vue d'Ensemble
- **KPIs principaux** : Chiffre d'affaires, Nombre de ventes, Clients actifs, Panier moyen
- **Graphique en courbes** : Évolution mensuelle du CA 2023
- **Graphique en secteurs** : Répartition des ventes par catégorie
- **Carte géographique** : Performance par région

#### 2. Analyse des Ventes
- **Graphique en barres** : Top 10 des produits
- **Graphique en aires empilées** : Évolution des ventes par catégorie
- **Tableau détaillé** : Transactions récentes
- **Indicateurs de tendance** : Comparaisons mensuelles

#### 3. Analyse Client
- **Segmentation clients** : Par région, âge, comportement d'achat
- **Analyse de cohorte** : Rétention client
- **Panier moyen** : Par segment de clientèle
- **Géolocalisation** : Répartition géographique des clients

#### 4. Performance Magasins
- **Comparatif magasins** : CA, nombre de transactions, clients uniques
- **Analyse temporelle** : Performance par jour/semaine/mois
- **Indicateurs opérationnels** : Taux de conversion, tickets moyens

## Configuration de la Source de Données

### Connexion au Cube SSAS
```
Type de source : SQL Server Analysis Services
Serveur : [NOM_SERVEUR_SSAS]
Base de données : ProjetBI_UCBL
Mode de connexion : Import / DirectQuery
```

### Connexion SQL Server (Données détaillées)
```
Type de source : SQL Server
Serveur : [NOM_SERVEUR_SQL]
Base de données : ProjetBI_UCBL
Tables utilisées :
- dw.DimTemps
- dw.DimProduit  
- dw.DimClient
- dw.DimMagasin
- dw.FactVentes
```

## Mesures DAX Personnalisées

### Mesures de Base
```dax
-- Chiffre d'Affaires Total
CA Total = SUM(FactVentes[MontantNet])

-- Nombre de Transactions
Nb Transactions = COUNT(FactVentes[VenteKey])

-- Panier Moyen
Panier Moyen = DIVIDE([CA Total], [Nb Transactions])

-- Clients Uniques
Clients Uniques = DISTINCTCOUNT(FactVentes[ClientKey])
```

### Mesures Temporelles
```dax
-- CA Mois Précédent
CA Mois Precedent = 
CALCULATE(
    [CA Total],
    DATEADD(DimTemps[Date], -1, MONTH)
)

-- Évolution CA
Evolution CA = 
DIVIDE(
    [CA Total] - [CA Mois Precedent],
    [CA Mois Precedent]
)

-- CA Année Précédente
CA Annee Precedente = 
CALCULATE(
    [CA Total],
    SAMEPERIODLASTYEAR(DimTemps[Date])
)
```

### Mesures de Performance
```dax
-- Top Produit (Rang)
Rang Produit = 
RANKX(
    ALL(DimProduit[NomProduit]),
    [CA Total],
    ,
    DESC
)

-- Part de Marché Catégorie
Part Categorie = 
DIVIDE(
    [CA Total],
    CALCULATE(
        [CA Total],
        ALL(DimProduit[Categorie])
    )
)

-- Taux de Croissance
Taux Croissance = 
DIVIDE(
    [CA Total] - [CA Annee Precedente],
    [CA Annee Precedente]
)
```

## Filtres et Slicers

### Filtres Temporels
- **Année** : Slicer sur DimTemps[Annee]
- **Trimestre** : Slicer sur DimTemps[Trimestre]  
- **Mois** : Slicer sur DimTemps[NomMois]

### Filtres Géographiques
- **Région** : Slicer sur DimClient[Region] et DimMagasin[Region]
- **Ville** : Slicer sur DimClient[Ville] et DimMagasin[Ville]

### Filtres Produits
- **Catégorie** : Slicer sur DimProduit[Categorie]
- **Marque** : Slicer sur DimProduit[Marque]

## Formatage et Design

### Thème Personnalisé
- **Couleur primaire** : #2c3e50 (Bleu foncé)
- **Couleur secondaire** : #3498db (Bleu)
- **Couleur d'accent** : #e74c3c (Rouge)
- **Couleur de succès** : #27ae60 (Vert)

### Polices
- **Titre principal** : Segoe UI, 18pt, Gras
- **Sous-titres** : Segoe UI, 14pt, Semi-gras  
- **Texte** : Segoe UI, 11pt, Normal

### Mise en Page
- **Marges** : 20px sur tous les côtés
- **Espacement** : 15px entre les visuels
- **Grille** : Alignement sur une grille 12x8

## Actualisation des Données

### Planification
- **Fréquence** : Quotidienne à 06:00
- **Mode** : Actualisation complète
- **Notifications** : En cas d'échec uniquement

### Configuration Gateway
```
Gateway : Passerelle de données locale
Serveur SQL : [NOM_SERVEUR]
Compte de service : [COMPTE_SERVICE]
Chiffrement : Activé
```

## Sécurité et Accès

### Sécurité au Niveau des Lignes (RLS)
```dax
-- Filtre par région pour les responsables régionaux
[Region] = USERNAME()
```

### Rôles Définis
- **Administrateur** : Accès complet
- **Manager Régional** : Accès aux données de sa région
- **Analyste** : Accès en lecture seule
- **Utilisateur Final** : Accès aux rapports publiés

## Publication et Distribution

### Workspace Power BI
- **Nom** : Projet BI UCBL
- **Type** : Premium / Pro
- **Membres** : Équipe projet UCBL

### Applications
- **Nom de l'app** : Dashboard Ventes UCBL
- **Audience** : Direction, Managers, Analystes
- **Mise à jour** : Automatique

## Instructions de Déploiement

### Prérequis
1. Power BI Desktop installé
2. Accès au serveur SQL Server
3. Accès au serveur SSAS
4. Compte Power BI Pro/Premium

### Étapes de Création
1. Ouvrir Power BI Desktop
2. Se connecter aux sources de données (SQL Server et SSAS)
3. Importer les données ou configurer DirectQuery
4. Créer les mesures DAX personnalisées
5. Construire les pages de rapport selon la structure définie
6. Appliquer le thème et le formatage
7. Configurer les filtres et slicers
8. Tester l'interactivité
9. Publier sur le service Power BI
10. Configurer l'actualisation automatique
11. Créer l'application et distribuer

### Maintenance
- Vérification mensuelle des performances
- Mise à jour des mesures selon les besoins métier
- Optimisation des requêtes si nécessaire
- Formation des utilisateurs finaux
