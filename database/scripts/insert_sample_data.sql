-- Script d'insertion de données d'exemple pour le projet BI
-- Auteur: Oussema Abdelmoula Projet UCBL - Décembre 2023

USE ProjetBI_UCBL;
GO

-- =============================================
-- INSERTION DIMENSION TEMPS (2023)
-- =============================================

DECLARE @StartDate DATE = '2023-01-01';
DECLARE @EndDate DATE = '2023-12-31';
DECLARE @CurrentDate DATE = @StartDate;

WHILE @CurrentDate <= @EndDate
BEGIN
    INSERT INTO [dw].[DimTemps] (
        [DateKey], [Date], [Annee], [Trimestre], [Mois], [NomMois], 
        [Semaine], [Jour], [NomJour], [EstWeekend]
    )
    VALUES (
        CAST(FORMAT(@CurrentDate, 'yyyyMMdd') AS INT),
        @CurrentDate,
        YEAR(@CurrentDate),
        DATEPART(QUARTER, @CurrentDate),
        MONTH(@CurrentDate),
        CASE MONTH(@CurrentDate)
            WHEN 1 THEN 'Janvier' WHEN 2 THEN 'Février' WHEN 3 THEN 'Mars'
            WHEN 4 THEN 'Avril' WHEN 5 THEN 'Mai' WHEN 6 THEN 'Juin'
            WHEN 7 THEN 'Juillet' WHEN 8 THEN 'Août' WHEN 9 THEN 'Septembre'
            WHEN 10 THEN 'Octobre' WHEN 11 THEN 'Novembre' WHEN 12 THEN 'Décembre'
        END,
        DATEPART(WEEK, @CurrentDate),
        DAY(@CurrentDate),
        CASE DATEPART(WEEKDAY, @CurrentDate)
            WHEN 1 THEN 'Dimanche' WHEN 2 THEN 'Lundi' WHEN 3 THEN 'Mardi'
            WHEN 4 THEN 'Mercredi' WHEN 5 THEN 'Jeudi' WHEN 6 THEN 'Vendredi'
            WHEN 7 THEN 'Samedi'
        END,
        CASE WHEN DATEPART(WEEKDAY, @CurrentDate) IN (1, 7) THEN 1 ELSE 0 END
    );
    
    SET @CurrentDate = DATEADD(DAY, 1, @CurrentDate);
END;

-- =============================================
-- INSERTION DIMENSION PRODUIT
-- =============================================

INSERT INTO [dw].[DimProduit] ([ProduitID], [NomProduit], [Categorie], [SousCategorie], [Marque], [Prix])
VALUES 
    ('PROD001', 'Ordinateur Portable Dell XPS 13', 'Informatique', 'Ordinateurs', 'Dell', 1299.99),
    ('PROD002', 'iPhone 15 Pro', 'Téléphonie', 'Smartphones', 'Apple', 1229.00),
    ('PROD003', 'Samsung Galaxy S23', 'Téléphonie', 'Smartphones', 'Samsung', 899.00),
    ('PROD004', 'MacBook Air M2', 'Informatique', 'Ordinateurs', 'Apple', 1499.00),
    ('PROD005', 'Écran LG UltraWide 34"', 'Informatique', 'Moniteurs', 'LG', 599.99),
    ('PROD006', 'Casque Sony WH-1000XM5', 'Audio', 'Casques', 'Sony', 399.99),
    ('PROD007', 'Tablette iPad Pro 12.9"', 'Informatique', 'Tablettes', 'Apple', 1199.00),
    ('PROD008', 'Imprimante HP LaserJet Pro', 'Informatique', 'Imprimantes', 'HP', 299.99),
    ('PROD009', 'Souris Logitech MX Master 3', 'Informatique', 'Accessoires', 'Logitech', 99.99),
    ('PROD010', 'Clavier mécanique Corsair K95', 'Informatique', 'Accessoires', 'Corsair', 199.99);

-- =============================================
-- INSERTION DIMENSION CLIENT
-- =============================================

INSERT INTO [dw].[DimClient] ([ClientID], [Prenom], [Nom], [Email], [Telephone], [DateNaissance], [Ville], [Region])
VALUES 
    ('CLI001', 'Marie', 'Dubois', 'marie.dubois@email.com', '0123456789', '1985-03-15', 'Lyon', 'Auvergne-Rhône-Alpes'),
    ('CLI002', 'Pierre', 'Martin', 'pierre.martin@email.com', '0234567890', '1990-07-22', 'Paris', 'Île-de-France'),
    ('CLI003', 'Sophie', 'Bernard', 'sophie.bernard@email.com', '0345678901', '1988-11-08', 'Marseille', 'Provence-Alpes-Côte d''Azur'),
    ('CLI004', 'Jean', 'Petit', 'jean.petit@email.com', '0456789012', '1992-01-30', 'Toulouse', 'Occitanie'),
    ('CLI005', 'Anne', 'Durand', 'anne.durand@email.com', '0567890123', '1987-05-14', 'Nice', 'Provence-Alpes-Côte d''Azur'),
    ('CLI006', 'Michel', 'Leroy', 'michel.leroy@email.com', '0678901234', '1983-09-12', 'Nantes', 'Pays de la Loire'),
    ('CLI007', 'Isabelle', 'Moreau', 'isabelle.moreau@email.com', '0789012345', '1991-12-03', 'Strasbourg', 'Grand Est'),
    ('CLI008', 'François', 'Simon', 'francois.simon@email.com', '0890123456', '1989-04-25', 'Montpellier', 'Occitanie'),
    ('CLI009', 'Catherine', 'Laurent', 'catherine.laurent@email.com', '0901234567', '1986-08-17', 'Bordeaux', 'Nouvelle-Aquitaine'),
    ('CLI010', 'Alain', 'Lefebvre', 'alain.lefebvre@email.com', '0012345678', '1984-02-11', 'Lille', 'Hauts-de-France');

-- =============================================
-- INSERTION DIMENSION MAGASIN
-- =============================================

INSERT INTO [dw].[DimMagasin] ([MagasinID], [NomMagasin], [Adresse], [Ville], [Region], [CodePostal], [Superficie], [DateOuverture], [Responsable])
VALUES 
    ('MAG001', 'TechStore Lyon Centre', '45 Rue de la République', 'Lyon', 'Auvergne-Rhône-Alpes', '69002', 250, '2020-01-15', 'Laurent Dubois'),
    ('MAG002', 'TechStore Paris Châtelet', '12 Rue de Rivoli', 'Paris', 'Île-de-France', '75001', 400, '2019-03-20', 'Marie Martin'),
    ('MAG003', 'TechStore Marseille Vieux-Port', '78 La Canebière', 'Marseille', 'Provence-Alpes-Côte d''Azur', '13001', 300, '2021-06-10', 'Pierre Bernard'),
    ('MAG004', 'TechStore Toulouse Capitole', '23 Place du Capitole', 'Toulouse', 'Occitanie', '31000', 200, '2020-09-05', 'Sophie Petit'),
    ('MAG005', 'TechStore Nice Masséna', '15 Avenue Jean Médecin', 'Nice', 'Provence-Alpes-Côte d''Azur', '06000', 180, '2022-02-28', 'Jean Durand');

-- =============================================
-- INSERTION FAIT VENTES (Données d'exemple pour 2023)
-- =============================================

-- Variables pour la génération aléatoire
DECLARE @i INT = 1;
DECLARE @NbVentes INT = 1000;

WHILE @i <= @NbVentes
BEGIN
    DECLARE @DateVente DATE = DATEADD(DAY, ABS(CHECKSUM(NEWID())) % 365, '2023-01-01');
    DECLARE @DateKey INT = CAST(FORMAT(@DateVente, 'yyyyMMdd') AS INT);
    DECLARE @ProduitKey INT = (ABS(CHECKSUM(NEWID())) % 10) + 1;
    DECLARE @ClientKey INT = (ABS(CHECKSUM(NEWID())) % 10) + 1;
    DECLARE @MagasinKey INT = (ABS(CHECKSUM(NEWID())) % 5) + 1;
    DECLARE @Quantite INT = (ABS(CHECKSUM(NEWID())) % 5) + 1;
    DECLARE @PrixUnitaire DECIMAL(10,2) = (SELECT [Prix] FROM [dw].[DimProduit] WHERE [ProduitKey] = @ProduitKey);
    DECLARE @Remise DECIMAL(10,2) = CASE WHEN ABS(CHECKSUM(NEWID())) % 10 < 3 THEN (@Quantite * @PrixUnitaire * 0.1) ELSE 0 END;
    
    INSERT INTO [dw].[FactVentes] (
        [DateKey], [ProduitKey], [ClientKey], [MagasinKey], 
        [Quantite], [PrixUnitaire], [Remise], [NumeroCommande], [DateHeure]
    )
    VALUES (
        @DateKey, @ProduitKey, @ClientKey, @MagasinKey,
        @Quantite, @PrixUnitaire, @Remise, 
        'CMD' + RIGHT('000000' + CAST(@i AS VARCHAR(6)), 6),
        CAST(@DateVente AS DATETIME2)
    );
    
    SET @i = @i + 1;
END;

-- =============================================
-- VÉRIFICATION DES DONNÉES
-- =============================================

SELECT 'Dimension Temps' AS [Table], COUNT(*) AS [Nombre_Lignes] FROM [dw].[DimTemps]
UNION ALL
SELECT 'Dimension Produit', COUNT(*) FROM [dw].[DimProduit]
UNION ALL
SELECT 'Dimension Client', COUNT(*) FROM [dw].[DimClient]
UNION ALL
SELECT 'Dimension Magasin', COUNT(*) FROM [dw].[DimMagasin]
UNION ALL
SELECT 'Fait Ventes', COUNT(*) FROM [dw].[FactVentes];

PRINT 'Données d''exemple insérées avec succès';
