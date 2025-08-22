// Analytics View
async function loadAnalytics() {
    try {
        showLoading(true);
        
        // Try backend first; fall back to mock data if it fails
        let analyticsData;
        try {
            if (window.api && typeof window.api.getAnalyticsData === 'function') {
                analyticsData = await window.api.getAnalyticsData();
            }
        } catch (e) {
            console.warn('Falling back to mock analytics data:', e);
        }

        if (!analyticsData) {
        // Mock data - fallback
        analyticsData = {
            riskTrend: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
                highRisk: [45, 52, 48, 60, 55, 58, 50, 45],
                mediumRisk: [85, 78, 82, 90, 88, 95, 100, 95],
                lowRisk: [120, 115, 125, 130, 140, 135, 130, 140]
            },
            riskBySector: {
                labels: ['Technology', 'Finance', 'Healthcare', 'Retail', 'Manufacturing', 'Other'],
                values: [25, 30, 15, 10, 12, 8],
                colors: [
                    'rgba(54, 162, 235, 0.7)',
                    'rgba(255, 99, 132, 0.7)',
                    'rgba(75, 192, 192, 0.7)',
                    'rgba(255, 206, 86, 0.7)',
                    'rgba(153, 102, 255, 0.7)',
                    'rgba(201, 203, 207, 0.7)'
                ]
            },
            creditUtilization: {
                labels: ['0-20%', '21-40%', '41-60%', '61-80%', '81-100%'],
                values: [45, 120, 85, 40, 10]
            },
            recentAnalytics: [
                { id: 1, name: 'Monthly Risk Report', date: '2023-08-21', type: 'report' },
                { id: 2, name: 'Credit Score Analysis', date: '2023-08-15', type: 'analysis' },
                { id: 3, name: 'Sector Risk Comparison', date: '2023-08-10', type: 'comparison' },
                { id: 4, name: 'Quarterly Risk Assessment', date: '2023-08-01', type: 'report' }
            ]
        };
        }

        renderAnalytics(analyticsData);
    } catch (error) {
        console.error('Error loading analytics:', error);
        showError('Failed to load analytics data');
    } finally {
        showLoading(false);
    }
}

function renderAnalytics(data) {
    const rootEl = document.getElementById('viewRoot') || document.querySelector('.main-content');
    if (!rootEl) return;

    rootEl.innerHTML = `
        <div class="content-container">
        <div class="hero-header">
            <div class="hero-title">
                <h1>Analytics</h1>
                <p class="text-muted mb-0">Insights and risk breakdowns across clients and sectors</p>
            </div>
            <div class="hero-actions">
                <div class="btn-group" role="group">
                    <button type="button" class="btn btn-outline-primary active" data-period="7d">7 Days</button>
                    <button type="button" class="btn btn-outline-primary" data-period="30d">30 Days</button>
                    <button type="button" class="btn btn-outline-primary" data-period="90d">90 Days</button>
                </div>
                <button class="btn btn-primary" id="exportAnalytics">
                    <i class="bi bi-download"></i> Export
                </button>
            </div>
        </div>

        <div class="row g-4 mb-4">
            <!-- Risk Trend Chart -->
            <div class="col-12">
                <div class="card">
                    <div class="card-body">
                        <h5 class="card-title">Risk Trend Over Time</h5>
                        <div class="chart-container">
                            <canvas id="riskTrendChart"></canvas>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="row g-4 mb-4">
            <!-- Risk by Sector -->
            <div class="col-md-8">
                <div class="card h-100">
                    <div class="card-body">
                        <h5 class="card-title">Risk Distribution by Sector</h5>
                        <div class="chart-container-sm">
                            <canvas id="sectorRiskChart"></canvas>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Credit Utilization -->
            <div class="col-md-4">
                <div class="card h-100">
                    <div class="card-body">
                        <h5 class="card-title">Credit Utilization</h5>
                        <div class="chart-container-sm">
                            <canvas id="utilizationChart"></canvas>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Recent Analytics -->
        <div class="card">
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h5 class="card-title mb-0">Recent Analytics</h5>
                    <button class="btn btn-sm btn-outline-primary" id="newAnalysis">
                        <i class="bi bi-plus-lg"></i> New Analysis
                    </button>
                </div>
                <div class="table-responsive">
                    <table class="table table-hover">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Type</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.recentAnalytics.map(item => `
                                <tr>
                                    <td>${item.name}</td>
                                    <td><span class="badge bg-secondary">${item.type}</span></td>
                                    <td>${item.date}</td>
                                    <td>
                                        <button class="btn btn-sm btn-outline-primary">
                                            <i class="bi bi-eye"></i> View
                                        </button>
                                        <button class="btn btn-sm btn-outline-secondary">
                                            <i class="bi bi-download"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
        </div>
    `;

    // Initialize charts
    renderRiskTrendChart(data.riskTrend);
    renderSectorRiskChart(data.riskBySector);
    renderUtilizationChart(data.creditUtilization);

    // Add event listeners
    document.querySelectorAll('[data-period]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('[data-period]').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            // In a real app, you would reload data for the selected period
        });
    });

    document.getElementById('exportAnalytics')?.addEventListener('click', () => {
        showToast('Exporting analytics data...', 'info');
        // In a real app, this would trigger a download
        setTimeout(() => showToast('Analytics exported successfully!', 'success'), 1500);
    });

    document.getElementById('newAnalysis')?.addEventListener('click', () => {
        // In a real app, this would open a new analysis modal
        showToast('Create new analysis', 'info');
    });
}

function renderRiskTrendChart(data) {
    const ctx = document.getElementById('riskTrendChart')?.getContext('2d');
    if (!ctx) return;

    const tc = (name, alpha = 1) => {
        const v = getComputedStyle(document.documentElement)
            .getPropertyValue(`--${name}-rgb`).trim() || '99, 102, 241';
        return alpha < 1 ? `rgba(${v}, ${alpha})` : `rgb(${v})`;
    };

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.labels,
            datasets: [
                {
                    label: 'High Risk',
                    data: data.highRisk,
                    borderColor: tc('danger'),
                    backgroundColor: tc('danger', 0.12),
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Medium Risk',
                    data: data.mediumRisk,
                    borderColor: tc('warning'),
                    backgroundColor: tc('warning', 0.12),
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Low Risk',
                    data: data.lowRisk,
                    borderColor: tc('success'),
                    backgroundColor: tc('success', 0.12),
                    tension: 0.3,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top'
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Number of Clients'
                    }
                }
            }
        }
    });
}

function renderSectorRiskChart(data) {
    const ctx = document.getElementById('sectorRiskChart')?.getContext('2d');
    if (!ctx) return;

    const tc = (name, alpha = 1) => {
        const v = getComputedStyle(document.documentElement)
            .getPropertyValue(`--${name}-rgb`).trim() || '99, 102, 241';
        return alpha < 1 ? `rgba(${v}, ${alpha})` : `rgb(${v})`;
    };

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Number of Clients',
                data: data.values,
                backgroundColor: [
                    tc('danger', 0.7),
                    tc('accent1', 0.7),
                    tc('success', 0.7),
                    tc('warning', 0.7),
                    tc('accent3', 0.7),
                    tc('muted', 0.7)
                ],
                borderColor: [
                    tc('danger', 1),
                    tc('accent1', 1),
                    tc('success', 1),
                    tc('warning', 1),
                    tc('accent3', 1),
                    tc('muted', 1)
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Number of Clients'
                    }
                }
            }
        }
    });
}

function renderUtilizationChart(data) {
    const ctx = document.getElementById('utilizationChart')?.getContext('2d');
    if (!ctx) return;

    const tc = (name, alpha = 1) => {
        const v = getComputedStyle(document.documentElement)
            .getPropertyValue(`--${name}-rgb`).trim() || '99, 102, 241';
        return alpha < 1 ? `rgba(${v}, ${alpha})` : `rgb(${v})`;
    };

    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: data.labels,
            datasets: [{
                data: data.values,
                backgroundColor: [
                    tc('success', 0.75),  // 0-20%
                    tc('danger', 0.75),   // 21-40%
                    tc('warning', 0.75),  // 41-60%
                    tc('accent1', 0.75),  // 61-80%
                    tc('danger', 0.75)    // 81-100%
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right'
                }
            }
        }
    });
}

// Make available globally
window.loadAnalytics = loadAnalytics;
