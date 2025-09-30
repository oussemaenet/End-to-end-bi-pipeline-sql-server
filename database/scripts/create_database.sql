-- Script de création de la base de données pour le projet BI
-- Auteur: Oussema Abdelmoula Projet UCBL - Décembre 2023

USE master;
GO

-- Supprimer la base de données si elle existe
IF EXISTS (SELECT name FROM sys.databases WHERE name = 'ProjetBI_UCBL')
BEGIN
    ALTER DATABASE ProjetBI_UCBL SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE ProjetBI_UCBL;
END
GO

-- Créer la nouvelle base de données
CREATE DATABASE ProjetBI_UCBL
ON 
( NAME = 'ProjetBI_UCBL_Data',
  FILENAME = 'C:\Program Files\Microsoft SQL Server\MSSQL15.MSSQLSERVER\MSSQL\DATA\ProjetBI_UCBL.mdf',
  SIZE = 100MB,
  MAXSIZE = 1GB,
  FILEGROWTH = 10MB )
LOG ON 
( NAME = 'ProjetBI_UCBL_Log',
  FILENAME = 'C:\Program Files\Microsoft SQL Server\MSSQL15.MSSQLSERVER\MSSQL\DATA\ProjetBI_UCBL.ldf',
  SIZE = 10MB,
  MAXSIZE = 100MB,
  FILEGROWTH = 5MB );
GO

-- Utiliser la nouvelle base de données
USE ProjetBI_UCBL;
GO

-- Créer le schéma pour les données
CREATE SCHEMA [dw] AUTHORIZATION [dbo];
GO

PRINT 'Base de données ProjetBI_UCBL créée avec succès';
