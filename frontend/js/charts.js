/**
 * Gestion des graphiques pour le Dashboard BI UCBL
 * Auteur: oussema Abdelmoula Projet UCBL - Décembre 2023
 */

class ChartManager {
    constructor() {
        this.charts = {};
        this.defaultColors = {
            primary: '#3498db',
            secondary: '#2ecc71',
            accent: '#e74c3c',
            warning: '#f39c12',
            info: '#9b59b6'
        };
        
        // Configuration par défaut pour Chart.js
        Chart.defaults.font.family = "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
        Chart.defaults.color = '#2c3e50';
        Chart.defaults.plugins.legend.labels.usePointStyle = true;
    }

    /**
     * Créer le graphique d'évolution du chiffre d'affaires
     */
    async createRevenueChart() {
        const ctx = document.getElementById('revenueChart');
        if (!ctx) return;

        try {
            const data = await dataService.getRevenueEvolution();
            
            if (this.charts.revenue) {
                this.charts.revenue.destroy();
            }

            this.charts.revenue = new Chart(ctx, {
                type: 'line',
                data: data,
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: {
                        intersect: false,
                        mode: 'index'
                    },
                    plugins: {
                        title: {
                            display: false
                        },
                        legend: {
                            position: 'top',
                            align: 'end'
                        },
                        tooltip: {
                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                            titleColor: '#ffffff',
                            bodyColor: '#ffffff',
                            borderColor: '#3498db',
                            borderWidth: 1,
                            callbacks: {
                                label: function(context) {
                                    return context.dataset.label + ': ' + 
                                           dataService.formatCurrency(context.parsed.y);
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            display: true,
                            title: {
                                display: true,
                                text: 'Mois'
                            },
                            grid: {
                                display: false
                            }
                        },
                        y: {
                            display: true,
                            title: {
                                display: true,
                                text: 'Chiffre d\'affaires (€)'
                            },
                            ticks: {
                                callback: function(value) {
                                    return dataService.formatCurrency(value);
                                }
                            }
                        }
                    }
                }
            });
        } catch (error) {
            console.error('Erreur lors de la création du graphique de revenus:', error);
        }
    }

    /**
     * Créer le graphique de répartition par catégorie
     */
    async createCategoryChart() {
        const ctx = document.getElementById('categoryChart');
        if (!ctx) return;

        try {
            const data = await dataService.getCategoryDistribution();
            
            if (this.charts.category) {
                this.charts.category.destroy();
            }

            this.charts.category = new Chart(ctx, {
                type: 'doughnut',
                data: data,
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'right'
                        },
                        tooltip: {
                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                            titleColor: '#ffffff',
                            bodyColor: '#ffffff',
                            borderColor: '#3498db',
                            borderWidth: 1,
                            callbacks: {
                                label: function(context) {
                                    const label = context.label || '';
                                    const value = context.parsed;
                                    const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                    const percentage = ((value / total) * 100).toFixed(1);
                                    return `${label}: ${percentage}%`;
                                }
                            }
                        }
                    },
                    cutout: '60%'
                }
            });
        } catch (error) {
            console.error('Erreur lors de la création du graphique de catégories:', error);
        }
    }

    /**
     * Créer le graphique des top produits
     */
    async createTopProductsChart() {
        const ctx = document.getElementById('topProductsChart');
        if (!ctx) return;

        try {
            const data = await dataService.getTopProducts();
            
            if (this.charts.topProducts) {
                this.charts.topProducts.destroy();
            }

            this.charts.topProducts = new Chart(ctx, {
                type: 'bar',
                data: data,
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    indexAxis: 'y',
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                            titleColor: '#ffffff',
                            bodyColor: '#ffffff',
                            borderColor: '#3498db',
                            borderWidth: 1,
                            callbacks: {
                                label: function(context) {
                                    return 'CA: ' + dataService.formatCurrency(context.parsed.x);
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            display: true,
                            title: {
                                display: true,
                                text: 'Chiffre d\'affaires (€)'
                            },
                            ticks: {
                                callback: function(value) {
                                    return dataService.formatCurrency(value);
                                }
                            }
                        },
                        y: {
                            display: true,
                            ticks: {
                                maxRotation: 0,
                                font: {
                                    size: 11
                                }
                            }
                        }
                    }
                }
            });
        } catch (error) {
            console.error('Erreur lors de la création du graphique des top produits:', error);
        }
    }

    /**
     * Créer le graphique de performance régionale
     */
    async createRegionalChart() {
        const ctx = document.getElementById('regionChart');
        if (!ctx) return;

        try {
            const data = await dataService.getRegionalPerformance();
            
            if (this.charts.regional) {
                this.charts.regional.destroy();
            }

            this.charts.regional = new Chart(ctx, {
                type: 'bar',
                data: data,
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'top'
                        },
                        tooltip: {
                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                            titleColor: '#ffffff',
                            bodyColor: '#ffffff',
                            borderColor: '#3498db',
                            borderWidth: 1,
                            callbacks: {
                                label: function(context) {
                                    const label = context.dataset.label || '';
                                    const value = Math.round(context.parsed.y);
                                    return `${label}: ${value}`;
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            display: true,
                            title: {
                                display: true,
                                text: 'Régions'
                            }
                        },
                        y: {
                            type: 'linear',
                            display: true,
                            position: 'left',
                            title: {
                                display: true,
                                text: 'Nombre de ventes'
                            }
                        },
                        y1: {
                            type: 'linear',
                            display: true,
                            position: 'right',
                            title: {
                                display: true,
                                text: 'Clients actifs'
                            },
                            grid: {
                                drawOnChartArea: false
                            }
                        }
                    }
                }
            });
        } catch (error) {
            console.error('Erreur lors de la création du graphique régional:', error);
        }
    }

    /**
     * Créer tous les graphiques
     */
    async createAllCharts() {
        this.showLoading();
        
        try {
            await Promise.all([
                this.createRevenueChart(),
                this.createCategoryChart(),
                this.createTopProductsChart(),
                this.createRegionalChart()
            ]);
        } catch (error) {
            console.error('Erreur lors de la création des graphiques:', error);
        } finally {
            this.hideLoading();
        }
    }

    /**
     * Mettre à jour tous les graphiques
     */
    async updateAllCharts(filters = {}) {
        this.showLoading();
        
        try {
            // Vider le cache pour forcer la récupération de nouvelles données
            dataService.clearCache();
            
            await Promise.all([
                this.updateRevenueChart(filters),
                this.updateCategoryChart(filters),
                this.updateTopProductsChart(filters),
                this.updateRegionalChart(filters)
            ]);
        } catch (error) {
            console.error('Erreur lors de la mise à jour des graphiques:', error);
        } finally {
            this.hideLoading();
        }
    }

    /**
     * Mettre à jour le graphique de revenus
     */
    async updateRevenueChart(filters = {}) {
        if (!this.charts.revenue) return;
        
        try {
            const data = await dataService.getRevenueEvolution(filters);
            this.charts.revenue.data = data;
            this.charts.revenue.update('active');
        } catch (error) {
            console.error('Erreur lors de la mise à jour du graphique de revenus:', error);
        }
    }

    /**
     * Mettre à jour le graphique de catégories
     */
    async updateCategoryChart(filters = {}) {
        if (!this.charts.category) return;
        
        try {
            const data = await dataService.getCategoryDistribution(filters);
            this.charts.category.data = data;
            this.charts.category.update('active');
        } catch (error) {
            console.error('Erreur lors de la mise à jour du graphique de catégories:', error);
        }
    }

    /**
     * Mettre à jour le graphique des top produits
     */
    async updateTopProductsChart(filters = {}) {
        if (!this.charts.topProducts) return;
        
        try {
            const data = await dataService.getTopProducts(filters);
            this.charts.topProducts.data = data;
            this.charts.topProducts.update('active');
        } catch (error) {
            console.error('Erreur lors de la mise à jour du graphique des top produits:', error);
        }
    }

    /**
     * Mettre à jour le graphique régional
     */
    async updateRegionalChart(filters = {}) {
        if (!this.charts.regional) return;
        
        try {
            const data = await dataService.getRegionalPerformance(filters);
            this.charts.regional.data = data;
            this.charts.regional.update('active');
        } catch (error) {
            console.error('Erreur lors de la mise à jour du graphique régional:', error);
        }
    }

    /**
     * Détruire tous les graphiques
     */
    destroyAllCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) {
                chart.destroy();
            }
        });
        this.charts = {};
    }

    /**
     * Exporter un graphique
     */
    exportChart(chartId, filename = 'chart') {
        const chart = this.charts[chartId];
        if (!chart) return;

        const link = document.createElement('a');
        link.download = `${filename}.png`;
        link.href = chart.toBase64Image();
        link.click();
    }

    /**
     * Afficher le loading
     */
    showLoading() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.style.display = 'flex';
        }
    }

    /**
     * Masquer le loading
     */
    hideLoading() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.style.display = 'none';
        }
    }

    /**
     * Redimensionner tous les graphiques
     */
    resizeAllCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) {
                chart.resize();
            }
        });
    }
}

// Instance globale du gestionnaire de graphiques
const chartManager = new ChartManager();
