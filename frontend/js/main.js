/**
 * Script principal pour le Dashboard BI UCBL
 * Auteur: oussema Abdelmoula Projet UCBL - Décembre 2023
 */

class DashboardApp {
    constructor() {
        this.currentFilters = {
            dateFilter: '2023',
            regionFilter: 'all',
            categoryFilter: 'all'
        };
        
        this.init();
    }

    /**
     * Initialisation de l'application
     */
    async init() {
        this.setupEventListeners();
        await this.loadInitialData();
        this.updateLastUpdateTime();
        
        // Actualisation automatique toutes les 5 minutes
        setInterval(() => {
            this.refreshData();
        }, 5 * 60 * 1000);
    }

    /**
     * Configuration des écouteurs d'événements
     */
    setupEventListeners() {
        // Filtres
        document.getElementById('dateFilter')?.addEventListener('change', (e) => {
            this.currentFilters.dateFilter = e.target.value;
            this.applyFilters();
        });

        document.getElementById('regionFilter')?.addEventListener('change', (e) => {
            this.currentFilters.regionFilter = e.target.value;
            this.applyFilters();
        });

        document.getElementById('categoryFilter')?.addEventListener('change', (e) => {
            this.currentFilters.categoryFilter = e.target.value;
            this.applyFilters();
        });

        // Bouton d'actualisation
        document.getElementById('refreshData')?.addEventListener('click', () => {
            this.refreshData();
        });

        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleNavigation(e.target);
            });
        });

        // Actions des graphiques
        document.querySelectorAll('.btn-chart-action').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.handleChartAction(e.target);
            });
        });

        // Recherche dans le tableau
        document.querySelector('.search-input')?.addEventListener('input', (e) => {
            this.filterTable(e.target.value);
        });

        // Pagination
        document.querySelectorAll('.btn-pagination').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (!e.target.disabled && !e.target.classList.contains('active')) {
                    this.handlePagination(e.target);
                }
            });
        });

        // Redimensionnement de la fenêtre
        window.addEventListener('resize', () => {
            chartManager.resizeAllCharts();
        });
    }

    /**
     * Chargement des données initiales
     */
    async loadInitialData() {
        try {
            chartManager.showLoading();
            
            // Charger les KPIs et les graphiques en parallèle
            await Promise.all([
                this.loadKPIs(),
                chartManager.createAllCharts(),
                this.loadSalesTable()
            ]);
            
        } catch (error) {
            console.error('Erreur lors du chargement initial:', error);
            this.showError('Erreur lors du chargement des données');
        } finally {
            chartManager.hideLoading();
        }
    }

    /**
     * Chargement des KPIs
     */
    async loadKPIs() {
        try {
            const kpis = await dataService.getKPIs(this.currentFilters);
            this.updateKPIDisplay(kpis);
        } catch (error) {
            console.error('Erreur lors du chargement des KPIs:', error);
        }
    }

    /**
     * Mise à jour de l'affichage des KPIs
     */
    updateKPIDisplay(kpis) {
        // Chiffre d'affaires
        const revenueElement = document.getElementById('totalRevenue');
        if (revenueElement) {
            revenueElement.textContent = dataService.formatCurrency(kpis.totalRevenue.value);
        }

        // Nombre de ventes
        const salesElement = document.getElementById('totalSales');
        if (salesElement) {
            salesElement.textContent = dataService.formatNumber(kpis.totalSales.value);
        }

        // Clients actifs
        const customersElement = document.getElementById('activeCustomers');
        if (customersElement) {
            customersElement.textContent = dataService.formatNumber(kpis.activeCustomers.value);
        }

        // Panier moyen
        const basketElement = document.getElementById('averageBasket');
        if (basketElement) {
            basketElement.textContent = dataService.formatCurrency(kpis.averageBasket.value);
        }

        // Mise à jour des indicateurs de tendance
        this.updateKPITrends(kpis);
    }

    /**
     * Mise à jour des tendances KPI
     */
    updateKPITrends(kpis) {
        const kpiCards = document.querySelectorAll('.kpi-card');
        const kpiKeys = ['totalRevenue', 'totalSales', 'activeCustomers', 'averageBasket'];
        
        kpiCards.forEach((card, index) => {
            const kpiKey = kpiKeys[index];
            const kpiData = kpis[kpiKey];
            
            if (kpiData) {
                const changeElement = card.querySelector('.kpi-change');
                if (changeElement) {
                    const icon = changeElement.querySelector('i');
                    const value = Math.abs(kpiData.change);
                    
                    changeElement.className = `kpi-change ${kpiData.trend === 'up' ? 'positive' : 'negative'}`;
                    icon.className = `fas fa-arrow-${kpiData.trend === 'up' ? 'up' : 'down'}`;
                    changeElement.innerHTML = `${icon.outerHTML} ${kpiData.trend === 'up' ? '+' : '-'}${value.toFixed(1)}%`;
                }
            }
        });
    }

    /**
     * Chargement du tableau des ventes
     */
    async loadSalesTable(page = 1, pageSize = 10) {
        try {
            const options = {
                page: page,
                pageSize: pageSize,
                ...this.currentFilters
            };
            
            const salesData = await dataService.getRecentSales(options);
            this.updateSalesTable(salesData);
        } catch (error) {
            console.error('Erreur lors du chargement du tableau:', error);
        }
    }

    /**
     * Mise à jour du tableau des ventes
     */
    updateSalesTable(salesData) {
        const tbody = document.getElementById('salesTableBody');
        if (!tbody) return;

        tbody.innerHTML = '';
        
        salesData.data.forEach(sale => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${sale.date}</td>
                <td>${sale.orderNumber}</td>
                <td>${sale.client}</td>
                <td>${sale.product}</td>
                <td>${sale.quantity}</td>
                <td>${dataService.formatCurrency(sale.amount)}</td>
                <td>${sale.store}</td>
            `;
            tbody.appendChild(row);
        });

        this.updatePagination(salesData);
    }

    /**
     * Mise à jour de la pagination
     */
    updatePagination(salesData) {
        const paginationInfo = document.querySelector('.pagination-info');
        if (paginationInfo) {
            const start = (salesData.page - 1) * salesData.pageSize + 1;
            const end = Math.min(start + salesData.pageSize - 1, salesData.total);
            paginationInfo.textContent = `Affichage ${start}-${end} sur ${salesData.total} résultats`;
        }
    }

    /**
     * Application des filtres
     */
    async applyFilters() {
        try {
            chartManager.showLoading();
            
            await Promise.all([
                this.loadKPIs(),
                chartManager.updateAllCharts(this.currentFilters),
                this.loadSalesTable()
            ]);
            
        } catch (error) {
            console.error('Erreur lors de l\'application des filtres:', error);
            this.showError('Erreur lors de l\'application des filtres');
        } finally {
            chartManager.hideLoading();
        }
    }

    /**
     * Actualisation des données
     */
    async refreshData() {
        try {
            // Vider le cache
            dataService.clearCache();
            
            // Animation du bouton d'actualisation
            const refreshBtn = document.getElementById('refreshData');
            const icon = refreshBtn?.querySelector('i');
            if (icon) {
                icon.classList.add('fa-spin');
            }
            
            await this.applyFilters();
            this.updateLastUpdateTime();
            
            // Arrêter l'animation
            if (icon) {
                setTimeout(() => {
                    icon.classList.remove('fa-spin');
                }, 1000);
            }
            
        } catch (error) {
            console.error('Erreur lors de l\'actualisation:', error);
            this.showError('Erreur lors de l\'actualisation des données');
        }
    }

    /**
     * Gestion de la navigation
     */
    handleNavigation(target) {
        // Retirer la classe active de tous les liens
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        // Ajouter la classe active au lien cliqué
        target.classList.add('active');
        
        // Ici, vous pourriez ajouter la logique pour changer de vue
        console.log('Navigation vers:', target.textContent);
    }

    /**
     * Gestion des actions des graphiques
     */
    handleChartAction(target) {
        const container = target.closest('.chart-container');
        const chartCanvas = container?.querySelector('canvas');
        
        if (!chartCanvas) return;
        
        const action = target.title;
        const chartId = chartCanvas.id.replace('Chart', '');
        
        switch (action) {
            case 'Exporter':
                chartManager.exportChart(chartId, `chart_${chartId}_${Date.now()}`);
                break;
            case 'Plein écran':
                this.toggleFullScreen(container);
                break;
        }
    }

    /**
     * Basculer en plein écran
     */
    toggleFullScreen(element) {
        if (!document.fullscreenElement) {
            element.requestFullscreen?.() || 
            element.mozRequestFullScreen?.() || 
            element.webkitRequestFullscreen?.() || 
            element.msRequestFullscreen?.();
        } else {
            document.exitFullscreen?.() || 
            document.mozCancelFullScreen?.() || 
            document.webkitExitFullscreen?.() || 
            document.msExitFullscreen?.();
        }
    }

    /**
     * Filtrer le tableau
     */
    filterTable(searchTerm) {
        const tbody = document.getElementById('salesTableBody');
        const rows = tbody?.querySelectorAll('tr');
        
        if (!rows) return;
        
        const term = searchTerm.toLowerCase();
        
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(term) ? '' : 'none';
        });
    }

    /**
     * Gestion de la pagination
     */
    handlePagination(target) {
        const text = target.textContent;
        let newPage = 1;
        
        if (text === 'Suivant') {
            newPage = this.getCurrentPage() + 1;
        } else if (text === 'Précédent') {
            newPage = this.getCurrentPage() - 1;
        } else if (!isNaN(text)) {
            newPage = parseInt(text);
        }
        
        this.loadSalesTable(newPage);
        this.updatePaginationButtons(newPage);
    }

    /**
     * Obtenir la page courante
     */
    getCurrentPage() {
        const activeBtn = document.querySelector('.btn-pagination.active');
        return activeBtn ? parseInt(activeBtn.textContent) : 1;
    }

    /**
     * Mettre à jour les boutons de pagination
     */
    updatePaginationButtons(currentPage) {
        document.querySelectorAll('.btn-pagination').forEach(btn => {
            btn.classList.remove('active');
            if (btn.textContent === currentPage.toString()) {
                btn.classList.add('active');
            }
        });
    }

    /**
     * Mettre à jour l'heure de dernière mise à jour
     */
    updateLastUpdateTime() {
        const element = document.getElementById('lastUpdate');
        if (element) {
            const now = new Date();
            const formatted = now.toLocaleDateString('fr-FR') + ' - ' + 
                            now.toLocaleTimeString('fr-FR', { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                            });
            element.textContent = formatted;
        }
    }

    /**
     * Afficher une erreur
     */
    showError(message) {
        console.error(message);
        // Ici, vous pourriez ajouter une notification toast ou un modal d'erreur
        alert(message);
    }

    /**
     * Afficher un message de succès
     */
    showSuccess(message) {
        console.log(message);
        // Ici, vous pourriez ajouter une notification toast de succès
    }
}

// Initialisation de l'application quand le DOM est chargé
document.addEventListener('DOMContentLoaded', () => {
    window.dashboardApp = new DashboardApp();
});

// Gestion des erreurs globales
window.addEventListener('error', (event) => {
    console.error('Erreur globale:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Promesse rejetée:', event.reason);
    event.preventDefault();
});
