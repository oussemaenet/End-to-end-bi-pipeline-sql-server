-- Script de création des tables pour le projet BI
-- Data Warehouse avec schéma en étoile
-- Auteur: Oussema Abdelmoula Projet UCBL - Décembre 2023

USE ProjetBI_UCBL;
GO

-- =============================================
-- TABLES DE DIMENSIONS
-- =============================================

-- Dimension Temps
CREATE TABLE [dw].[DimTemps] (
    [DateKey] INT PRIMARY KEY,
    [Date] DATE NOT NULL,
    [Annee] INT NOT NULL,
    [Trimestre] INT NOT NULL,
    [Mois] INT NOT NULL,
    [NomMois] NVARCHAR(20) NOT NULL,
    [Semaine] INT NOT NULL,
    [Jour] INT NOT NULL,
    [NomJour] NVARCHAR(20) NOT NULL,
    [EstWeekend] BIT NOT NULL DEFAULT 0
);

-- Dimension Produit
CREATE TABLE [dw].[DimProduit] (
    [ProduitKey] INT IDENTITY(1,1) PRIMARY KEY,
    [ProduitID] NVARCHAR(20) NOT NULL UNIQUE,
    [NomProduit] NVARCHAR(100) NOT NULL,
    [Categorie] NVARCHAR(50) NOT NULL,
    [SousCategorie] NVARCHAR(50) NULL,
    [Marque] NVARCHAR(50) NULL,
    [Prix] DECIMAL(10,2) NOT NULL,
    [DateCreation] DATETIME2 DEFAULT GETDATE(),
    [EstActif] BIT NOT NULL DEFAULT 1
);

-- Dimension Client
CREATE TABLE [dw].[DimClient] (
    [ClientKey] INT IDENTITY(1,1) PRIMARY KEY,
    [ClientID] NVARCHAR(20) NOT NULL UNIQUE,
    [Prenom] NVARCHAR(50) NOT NULL,
    [Nom] NVARCHAR(50) NOT NULL,
    [Email] NVARCHAR(100) NULL,
    [Telephone] NVARCHAR(20) NULL,
    [DateNaissance] DATE NULL,
    [Ville] NVARCHAR(50) NULL,
    [Region] NVARCHAR(50) NULL,
    [Pays] NVARCHAR(50) NOT NULL DEFAULT 'France',
    [DateInscription] DATETIME2 DEFAULT GETDATE(),
    [EstActif] BIT NOT NULL DEFAULT 1
);

-- Dimension Magasin
CREATE TABLE [dw].[DimMagasin] (
    [MagasinKey] INT IDENTITY(1,1) PRIMARY KEY,
    [MagasinID] NVARCHAR(20) NOT NULL UNIQUE,
    [NomMagasin] NVARCHAR(100) NOT NULL,
    [Adresse] NVARCHAR(200) NOT NULL,
    [Ville] NVARCHAR(50) NOT NULL,
    [Region] NVARCHAR(50) NOT NULL,
    [CodePostal] NVARCHAR(10) NOT NULL,
    [Superficie] INT NULL,
    [DateOuverture] DATE NOT NULL,
    [Responsable] NVARCHAR(100) NULL,
    [EstActif] BIT NOT NULL DEFAULT 1
);

-- =============================================
-- TABLE DE FAITS
-- =============================================

-- Fait Ventes
CREATE TABLE [dw].[FactVentes] (
    [VenteKey] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [DateKey] INT NOT NULL,
    [ProduitKey] INT NOT NULL,
    [ClientKey] INT NOT NULL,
    [MagasinKey] INT NOT NULL,
    [Quantite] INT NOT NULL,
    [PrixUnitaire] DECIMAL(10,2) NOT NULL,
    [MontantVente] AS ([Quantite] * [PrixUnitaire]) PERSISTED,
    [Remise] DECIMAL(10,2) NOT NULL DEFAULT 0,
    [MontantNet] AS ([Quantite] * [PrixUnitaire] - [Remise]) PERSISTED,
    [NumeroCommande] NVARCHAR(50) NOT NULL,
    [DateHeure] DATETIME2 NOT NULL DEFAULT GETDATE(),
    
    -- Clés étrangères
    CONSTRAINT FK_FactVentes_DimTemps FOREIGN KEY ([DateKey]) 
        REFERENCES [dw].[DimTemps]([DateKey]),
    CONSTRAINT FK_FactVentes_DimProduit FOREIGN KEY ([ProduitKey]) 
        REFERENCES [dw].[DimProduit]([ProduitKey]),
    CONSTRAINT FK_FactVentes_DimClient FOREIGN KEY ([ClientKey]) 
        REFERENCES [dw].[DimClient]([ClientKey]),
    CONSTRAINT FK_FactVentes_DimMagasin FOREIGN KEY ([MagasinKey]) 
        REFERENCES [dw].[DimMagasin]([MagasinKey])
);

-- =============================================
-- INDEX POUR OPTIMISATION
-- =============================================

-- Index sur la table de faits
CREATE NONCLUSTERED INDEX IX_FactVentes_DateKey 
    ON [dw].[FactVentes] ([DateKey]);

CREATE NONCLUSTERED INDEX IX_FactVentes_ProduitKey 
    ON [dw].[FactVentes] ([ProduitKey]);

CREATE NONCLUSTERED INDEX IX_FactVentes_ClientKey 
    ON [dw].[FactVentes] ([ClientKey]);

CREATE NONCLUSTERED INDEX IX_FactVentes_MagasinKey 
    ON [dw].[FactVentes] ([MagasinKey]);

-- Index composé pour les requêtes fréquentes
CREATE NONCLUSTERED INDEX IX_FactVentes_Date_Produit 
    ON [dw].[FactVentes] ([DateKey], [ProduitKey]) 
    INCLUDE ([Quantite], [MontantNet]);

PRINT 'Tables créées avec succès';
