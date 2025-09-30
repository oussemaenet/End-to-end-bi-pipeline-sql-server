# Guide d'Installation - Projet BI UCBL

## Vue d'Ensemble

Ce guide décrit l'installation et la configuration complète du projet BI UCBL, comprenant :
- Base de données SQL Server
- Cube Analysis Services (SSAS)
- Application front-end web
- Rapports Power BI

**Projet réalisé** : Décembre 2023 - UCBL  
**Technologies** : SQL Server, SSAS, Power BI, Visual Studio, HTML/CSS/JavaScript

---

## Prérequis Système

### Serveur Base de Données
- **OS** : Windows Server 2019/2022 ou Windows 10/11 Pro
- **RAM** : Minimum 8 GB (16 GB recommandé)
- **Stockage** : 50 GB d'espace libre
- **Processeur** : Intel Core i5 ou équivalent AMD

### Logiciels Requis
- **SQL Server 2019/2022** (Édition Standard ou Enterprise)
- **SQL Server Analysis Services** (Mode multidimensionnel)
- **SQL Server Management Studio (SSMS)**
- **Visual Studio 2019/2022** (Community ou supérieur)
- **Power BI Desktop** (dernière version)
- **IIS 10** ou serveur web équivalent
- **Navigateur web** moderne (Chrome, Firefox, Edge)

---

## Installation SQL Server

### 1. Installation SQL Server Database Engine

```powershell
# Télécharger SQL Server depuis le site Microsoft
# Lancer l'installation avec les options suivantes :

# Instance : MSSQLSERVER (instance par défaut)
# Authentification : Mode mixte (Windows + SQL Server)
# Services : 
#   - Database Engine Services
#   - Analysis Services (Mode multidimensionnel)
#   - Reporting Services
```

### 2. Configuration Post-Installation

```sql
-- Activer les protocoles réseau
-- Dans SQL Server Configuration Manager :
-- 1. SQL Server Network Configuration > Protocols for MSSQLSERVER
-- 2. Activer TCP/IP
-- 3. Redémarrer le service SQL Server
```

### 3. Configuration du Pare-feu

```powershell
# Ouvrir les ports nécessaires
netsh advfirewall firewall add rule name="SQL Server" dir=in action=allow protocol=TCP localport=1433
netsh advfirewall firewall add rule name="SQL Browser" dir=in action=allow protocol=UDP localport=1434
netsh advfirewall firewall add rule name="Analysis Services" dir=in action=allow protocol=TCP localport=2383
```

---

## Déploiement de la Base de Données

### 1. Création de la Base de Données

```bash
# Ouvrir SQL Server Management Studio (SSMS)
# Se connecter au serveur SQL Server
# Exécuter les scripts dans l'ordre suivant :
```

1. **Script 1** : `database/scripts/create_database.sql`
   ```sql
   -- Crée la base de données ProjetBI_UCBL
   -- Configure les fichiers de données et de log
   ```

2. **Script 2** : `database/scripts/create_tables.sql`
   ```sql
   -- Crée le schéma en étoile avec les dimensions et faits
   -- Tables : DimTemps, DimProduit, DimClient, DimMagasin, FactVentes
   ```

3. **Script 3** : `database/scripts/insert_sample_data.sql`
   ```sql
   -- Insère des données d'exemple pour 2023
   -- 365 jours, 10 produits, 10 clients, 5 magasins, 1000 ventes
   ```

### 2. Vérification de l'Installation

```sql
-- Vérifier que toutes les tables sont créées
SELECT 
    SCHEMA_NAME(schema_id) AS SchemaName,
    name AS TableName,
    create_date AS DateCreation
FROM sys.tables 
WHERE schema_id = SCHEMA_ID('dw')
ORDER BY name;

-- Vérifier les données
SELECT 
    'DimTemps' AS TableName, COUNT(*) AS NombreLignes FROM dw.DimTemps
UNION ALL
SELECT 'DimProduit', COUNT(*) FROM dw.DimProduit
UNION ALL
SELECT 'DimClient', COUNT(*) FROM dw.DimClient
UNION ALL
SELECT 'DimMagasin', COUNT(*) FROM dw.DimMagasin
UNION ALL
SELECT 'FactVentes', COUNT(*) FROM dw.FactVentes;
```

---

## Configuration Analysis Services (SSAS)

### 1. Installation et Configuration

```powershell
# Vérifier que SSAS est installé en mode multidimensionnel
# Services > SQL Server Analysis Services (MSSQLSERVER)
# Le service doit être démarré
```

### 2. Création du Projet SSAS

1. **Ouvrir Visual Studio**
2. **Nouveau Projet** > Analysis Services > Analysis Services Multidimensional Project
3. **Nom du projet** : ProjetBI_UCBL_SSAS
4. **Emplacement** : `analysis-services/`

### 3. Configuration de la Source de Données

```xml
<!-- Dans Visual Studio SSAS : -->
<!-- 1. Clic droit sur "Data Sources" > New Data Source -->
<!-- 2. Configurer la connexion : -->
Provider: Native OLE DB\SQL Server Native Client 11.0
Server: localhost (ou nom de votre serveur)
Database: ProjetBI_UCBL
Authentication: Windows Authentication
```

### 4. Création de la Vue de Source de Données (DSV)

```xml
<!-- 1. Clic droit sur "Data Source Views" > New Data Source View -->
<!-- 2. Sélectionner toutes les tables du schéma dw -->
<!-- 3. Configurer les relations entre les tables -->
<!-- 4. Nommer la DSV : ProjetBI_DSV -->
```

### 5. Création des Dimensions

Pour chaque dimension, créer dans Visual Studio :

**DimTemps :**
```xml
<!-- Attributs : DateKey (Key), Annee, Trimestre, Mois, NomMois -->
<!-- Hiérarchie : Annee > Trimestre > Mois -->
```

**DimProduit :**
```xml
<!-- Attributs : ProduitKey (Key), NomProduit, Categorie, Marque -->
<!-- Hiérarchie : Categorie > Marque > Produit -->
```

**DimClient :**
```xml
<!-- Attributs : ClientKey (Key), NomComplet, Ville, Region -->
<!-- Hiérarchie : Region > Ville > Client -->
```

**DimMagasin :**
```xml
<!-- Attributs : MagasinKey (Key), NomMagasin, Ville, Region -->
```

### 6. Création du Cube

1. **Clic droit sur "Cubes"** > New Cube
2. **Nom** : CubeVentesUCBL
3. **Table de faits** : FactVentes
4. **Mesures** :
   - Quantite (Sum)
   - MontantVente (Sum)
   - MontantNet (Sum)
   - NombreVentes (Count)

### 7. Déploiement du Cube

```powershell
# Dans Visual Studio :
# 1. Clic droit sur le projet > Properties
# 2. Deployment > Server : localhost
# 3. Database : ProjetBI_UCBL_SSAS
# 4. Clic droit sur le projet > Deploy
```

---

## Déploiement de l'Application Front-End

### 1. Configuration d'IIS

```powershell
# Activer IIS
Enable-WindowsOptionalFeature -Online -FeatureName IIS-WebServerRole, IIS-WebServer, IIS-CommonHttpFeatures, IIS-HttpErrors, IIS-HttpLogging, IIS-HttpRedirect, IIS-ApplicationDevelopment, IIS-NetFxExtensibility45, IIS-HealthAndDiagnostics, IIS-HttpTracing, IIS-Security, IIS-RequestFiltering, IIS-Performance, IIS-WebServerManagementTools, IIS-ManagementConsole, IIS-IIS6ManagementCompatibility, IIS-Metabase, IIS-ASPNET45

# Créer le site web
New-IISSite -Name "ProjetBI_UCBL" -PhysicalPath "C:\inetpub\wwwroot\ProjetBI_UCBL" -Port 8080
```

### 2. Copie des Fichiers

```powershell
# Copier le dossier frontend vers IIS
Copy-Item -Path "frontend/*" -Destination "C:\inetpub\wwwroot\ProjetBI_UCBL" -Recurse
```

### 3. Configuration des Permissions

```powershell
# Donner les permissions IIS_IUSRS
icacls "C:\inetpub\wwwroot\ProjetBI_UCBL" /grant "IIS_IUSRS:(OI)(CI)R" /T
```

### 4. Test de l'Application

```
URL : http://localhost:8080
Vérifier que la page s'affiche correctement
Les graphiques doivent se charger avec des données simulées
```

---

## Configuration Power BI

### 1. Installation Power BI Desktop

```powershell
# Télécharger depuis Microsoft Store ou site Microsoft
# Installer la dernière version
```

### 2. Connexion aux Sources de Données

**Connexion SSAS :**
```
1. Get Data > Analysis Services
2. Server: localhost
3. Database: ProjetBI_UCBL_SSAS
4. Mode: Connect live ou Import
```

**Connexion SQL Server :**
```
1. Get Data > SQL Server
2. Server: localhost
3. Database: ProjetBI_UCBL
4. Tables: Sélectionner les tables dw.*
```

### 3. Création du Rapport

Suivre la documentation dans `powerbi/reports/dashboard_ventes.pbix.md`

---

## Configuration de l'API (Optionnel)

### 1. Création d'une API REST

```csharp
// Dans Visual Studio, créer un projet Web API
// Configurer les contrôleurs pour exposer les données du cube
// Exemple : Controllers/VentesController.cs

[Route("api/[controller]")]
public class VentesController : ControllerBase
{
    [HttpGet("kpis")]
    public async Task<IActionResult> GetKPIs()
    {
        // Connexion SSAS et requête MDX
        // Retourner les KPIs en JSON
    }
}
```

### 2. Configuration CORS

```csharp
// Dans Startup.cs
services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend",
        builder => builder
            .WithOrigins("http://localhost:8080")
            .AllowAnyMethod()
            .AllowAnyHeader());
});
```

---

## Tests et Validation

### 1. Tests Base de Données

```sql
-- Test de performance
SET STATISTICS TIME ON;
SELECT 
    p.Categorie,
    SUM(f.MontantNet) as CA,
    COUNT(*) as NbVentes
FROM dw.FactVentes f
JOIN dw.DimProduit p ON f.ProduitKey = p.ProduitKey
JOIN dw.DimTemps t ON f.DateKey = t.DateKey
WHERE t.Annee = 2023
GROUP BY p.Categorie;
SET STATISTICS TIME OFF;
```

### 2. Tests SSAS

```mdx
-- Test de requête MDX dans SSMS
SELECT 
    [Measures].[Montant Net] ON COLUMNS,
    [DimProduit].[Categorie].[Categorie].MEMBERS ON ROWS
FROM [CubeVentesUCBL]
WHERE [DimTemps].[Annee].[2023];
```

### 3. Tests Front-End

```javascript
// Test dans la console du navigateur
dataService.getKPIs().then(data => console.log(data));
chartManager.createAllCharts();
```

---

## Maintenance et Monitoring

### 1. Sauvegarde

```sql
-- Script de sauvegarde quotidienne
BACKUP DATABASE ProjetBI_UCBL 
TO DISK = 'C:\Backup\ProjetBI_UCBL_' + FORMAT(GETDATE(), 'yyyyMMdd') + '.bak'
WITH COMPRESSION, CHECKSUM;
```

### 2. Monitoring

```sql
-- Surveillance des performances
SELECT 
    creation_time,
    last_execution_time,
    execution_count,
    total_elapsed_time/1000 as total_elapsed_time_sec,
    text
FROM sys.dm_exec_query_stats 
CROSS APPLY sys.dm_exec_sql_text(sql_handle)
WHERE text LIKE '%FactVentes%'
ORDER BY total_elapsed_time DESC;
```

### 3. Mise à Jour des Données

```sql
-- Script de mise à jour quotidienne (ETL simplifié)
-- À programmer dans SQL Server Agent
EXEC sp_refreshview 'dw.FactVentes';
```

---

## Dépannage

### Problèmes Courants

**1. Erreur de connexion SQL Server**
```
Solution : Vérifier les services, ports, authentification
```

**2. Cube SSAS non accessible**
```
Solution : Vérifier le déploiement, les permissions, le service SSAS
```

**3. Application web ne se charge pas**
```
Solution : Vérifier IIS, permissions, fichiers copiés
```

**4. Power BI ne se connecte pas**
```
Solution : Vérifier les sources de données, gateway si nécessaire
```

### Logs à Consulter

- **SQL Server** : `C:\Program Files\Microsoft SQL Server\MSSQL15.MSSQLSERVER\MSSQL\Log\ERRORLOG`
- **SSAS** : `C:\Program Files\Microsoft SQL Server\MSAS15.MSSQLSERVER\OLAP\Log\msmdsrv.log`
- **IIS** : `C:\inetpub\logs\LogFiles\W3SVC1\`

---

## Support et Contact

**Projet** : BI Dashboard UCBL - Décembre 2023  
**Documentation** : Voir README.md dans le répertoire racine  
**Architecture** : Schéma en étoile, Cube OLAP, Front-end responsive  

Pour toute question technique, consulter les logs et la documentation des technologies utilisées.
