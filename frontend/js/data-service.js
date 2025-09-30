/**
 * Service de gestion des données pour le Dashboard BI UCBL
 * Auteur: oussema Abdelmoula  Projet UCBL - Décembre 2023
 */

class DataService {
    constructor() {
        this.baseUrl = '/api'; // URL de base pour l'API
        this.cache = new Map();
        this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
    }

    /**
     * Méthode générique pour les appels API
     */
    async fetchData(endpoint, options = {}) {
        const cacheKey = `${endpoint}_${JSON.stringify(options)}`;
        
        // Vérifier le cache
        if (this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey);
            if (Date.now() - cached.timestamp < this.cacheTimeout) {
                return cached.data;
            }
        }

        try {
            // Simulation d'appel API - À remplacer par de vrais appels
            const data = await this.simulateApiCall(endpoint, options);
            
            // Mettre en cache
            this.cache.set(cacheKey, {
                data: data,
                timestamp: Date.now()
            });
            
            return data;
        } catch (error) {
            console.error(`Erreur lors de l'appel API ${endpoint}:`, error);
            throw error;
        }
    }

    /**
     * Simulation d'appels API (à remplacer par de vrais appels vers SQL Server/SSAS)
     */
    async simulateApiCall(endpoint, options = {}) {
        return new Promise((resolve) => {
            setTimeout(() => {
                switch (endpoint) {
                    case '/kpis':
                        resolve(this.getKPIData(options));
                        break;
                    case '/revenue-evolution':
                        resolve(this.getRevenueEvolutionData(options));
                        break;
                    case '/category-distribution':
                        resolve(this.getCategoryDistributionData(options));
                        break;
                    case '/top-products':
                        resolve(this.getTopProductsData(options));
                        break;
                    case '/regional-performance':
                        resolve(this.getRegionalPerformanceData(options));
                        break;
                    case '/recent-sales':
                        resolve(this.getRecentSalesData(options));
                        break;
                    default:
                        resolve({});
                }
            }, Math.random() * 1000 + 500); // Simulation de latence réseau
        });
    }

    /**
     * Données KPI simulées
     */
    getKPIData(options = {}) {
        return {
            totalRevenue: {
                value: 1234567,
                change: 12.5,
                trend: 'up'
            },
            totalSales: {
                value: 1000,
                change: 8.3,
                trend: 'up'
            },
            activeCustomers: {
                value: 850,
                change: 15.2,
                trend: 'up'
            },
            averageBasket: {
                value: 1235,
                change: -2.1,
                trend: 'down'
            }
        };
    }

    /**
     * Données d'évolution du chiffre d'affaires
     */
    getRevenueEvolutionData(options = {}) {
        const months = [
            'Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun',
            'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'
        ];
        
        const data = months.map((month, index) => ({
            month: month,
            revenue: 80000 + Math.random() * 40000 + (index * 2000),
            target: 100000 + (index * 1500)
        }));

        return {
            labels: data.map(d => d.month),
            datasets: [
                {
                    label: 'Chiffre d\'affaires réalisé',
                    data: data.map(d => d.revenue),
                    borderColor: '#3498db',
                    backgroundColor: 'rgba(52, 152, 219, 0.1)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Objectif',
                    data: data.map(d => d.target),
                    borderColor: '#e74c3c',
                    backgroundColor: 'rgba(231, 76, 60, 0.1)',
                    tension: 0.4,
                    borderDash: [5, 5]
                }
            ]
        };
    }

    /**
     * Données de répartition par catégorie
     */
    getCategoryDistributionData(options = {}) {
        return {
            labels: ['Informatique', 'Téléphonie', 'Audio', 'Accessoires'],
            datasets: [{
                data: [45, 30, 15, 10],
                backgroundColor: [
                    '#3498db',
                    '#2ecc71',
                    '#f39c12',
                    '#9b59b6'
                ],
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        };
    }

    /**
     * Données des top produits
     */
    getTopProductsData(options = {}) {
        const products = [
            'MacBook Air M2',
            'iPhone 15 Pro',
            'Dell XPS 13',
            'Samsung Galaxy S23',
            'iPad Pro 12.9"',
            'Sony WH-1000XM5',
            'LG UltraWide 34"',
            'Corsair K95',
            'HP LaserJet Pro',
            'Logitech MX Master 3'
        ];

        const revenues = products.map(() => Math.random() * 50000 + 10000);

        return {
            labels: products,
            datasets: [{
                label: 'Chiffre d\'affaires (€)',
                data: revenues,
                backgroundColor: '#3498db',
                borderColor: '#2980b9',
                borderWidth: 1
            }]
        };
    }

    /**
     * Données de performance régionale
     */
    getRegionalPerformanceData(options = {}) {
        const regions = [
            'Île-de-France',
            'Auvergne-Rhône-Alpes',
            'PACA',
            'Occitanie',
            'Nouvelle-Aquitaine'
        ];

        const data = regions.map(() => ({
            sales: Math.random() * 200 + 50,
            customers: Math.random() * 150 + 30
        }));

        return {
            labels: regions,
            datasets: [
                {
                    label: 'Nombre de ventes',
                    data: data.map(d => d.sales),
                    backgroundColor: 'rgba(52, 152, 219, 0.7)',
                    borderColor: '#3498db',
                    borderWidth: 1,
                    yAxisID: 'y'
                },
                {
                    label: 'Clients actifs',
                    data: data.map(d => d.customers),
                    backgroundColor: 'rgba(46, 204, 113, 0.7)',
                    borderColor: '#2ecc71',
                    borderWidth: 1,
                    yAxisID: 'y1'
                }
            ]
        };
    }

    /**
     * Données des ventes récentes
     */
    getRecentSalesData(options = {}) {
        const sampleData = [];
        const clients = [
            'Marie Dubois', 'Pierre Martin', 'Sophie Bernard', 'Jean Petit',
            'Anne Durand', 'Michel Leroy', 'Isabelle Moreau', 'François Simon'
        ];
        const products = [
            'MacBook Air M2', 'iPhone 15 Pro', 'Dell XPS 13', 'Samsung Galaxy S23',
            'iPad Pro 12.9"', 'Sony WH-1000XM5', 'LG UltraWide 34"'
        ];
        const stores = [
            'Lyon Centre', 'Paris Châtelet', 'Marseille Vieux-Port',
            'Toulouse Capitole', 'Nice Masséna'
        ];

        for (let i = 0; i < 50; i++) {
            const date = new Date();
            date.setDate(date.getDate() - Math.floor(Math.random() * 30));
            
            sampleData.push({
                date: date.toLocaleDateString('fr-FR'),
                orderNumber: `CMD${String(i + 1).padStart(6, '0')}`,
                client: clients[Math.floor(Math.random() * clients.length)],
                product: products[Math.floor(Math.random() * products.length)],
                quantity: Math.floor(Math.random() * 5) + 1,
                amount: (Math.random() * 2000 + 200).toFixed(2),
                store: stores[Math.floor(Math.random() * stores.length)]
            });
        }

        return {
            data: sampleData,
            total: sampleData.length,
            page: options.page || 1,
            pageSize: options.pageSize || 10
        };
    }

    /**
     * Méthodes publiques pour récupérer les données
     */
    async getKPIs(filters = {}) {
        return await this.fetchData('/kpis', filters);
    }

    async getRevenueEvolution(filters = {}) {
        return await this.fetchData('/revenue-evolution', filters);
    }

    async getCategoryDistribution(filters = {}) {
        return await this.fetchData('/category-distribution', filters);
    }

    async getTopProducts(filters = {}) {
        return await this.fetchData('/top-products', filters);
    }

    async getRegionalPerformance(filters = {}) {
        return await this.fetchData('/regional-performance', filters);
    }

    async getRecentSales(options = {}) {
        return await this.fetchData('/recent-sales', options);
    }

    /**
     * Vider le cache
     */
    clearCache() {
        this.cache.clear();
    }

    /**
     * Formater les nombres
     */
    formatNumber(number, options = {}) {
        const defaults = {
            locale: 'fr-FR',
            style: 'decimal',
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        };

        const config = { ...defaults, ...options };
        return new Intl.NumberFormat(config.locale, config).format(number);
    }

    /**
     * Formater les devises
     */
    formatCurrency(amount, currency = 'EUR') {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: currency
        }).format(amount);
    }

    /**
     * Formater les pourcentages
     */
    formatPercentage(value, decimals = 1) {
        return new Intl.NumberFormat('fr-FR', {
            style: 'percent',
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        }).format(value / 100);
    }
}

// Instance globale du service
const dataService = new DataService();
