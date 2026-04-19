-- Script de création de la base de données pour le projet BI.
-- Crée la base ProjetBI_UCBL ainsi que le schéma [dw] utilisé par le data warehouse.
-- Auteur : Oussema Abdelmoula — Projet UCBL, décembre 2023.

USE master;
GO

-- Supprimer la base de données si elle existe
IF EXISTS (SELECT name FROM sys.databases WHERE name = 'ProjetBI_UCBL')
BEGIN
    ALTER DATABASE ProjetBI_UCBL SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE ProjetBI_UCBL;
END
GO

-- Créer la base de données en laissant SQL Server choisir l'emplacement des
-- fichiers (configuration par défaut de l'instance). Ajouter une clause ON/LOG ON
-- si vous devez piloter finement la taille initiale ou le chemin des fichiers.
CREATE DATABASE ProjetBI_UCBL;
GO

-- Utiliser la nouvelle base de données
USE ProjetBI_UCBL;
GO

-- Créer le schéma pour les données
CREATE SCHEMA [dw] AUTHORIZATION [dbo];
GO

PRINT 'Base de données ProjetBI_UCBL créée avec succès';
