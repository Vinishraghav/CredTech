// Dashboard View
async function loadDashboard() {
    try {
        showLoading(true);
        
        // Try backend first; fall back to mock data if it fails
        let dashboardData;
        try {
            if (window.api && typeof window.api.getDashboardData === 'function') {
                dashboardData = await window.api.getDashboardData();
            }
        } catch (e) {
            console.debug('Falling back to mock dashboard data:', e);
        }

        if (!dashboardData) {
            // Mock data fallback
            dashboardData = {
            riskScore: 85,
            riskLevel: 'Moderate',
            totalClients: 245,
            highRiskClients: 32,
            mediumRiskClients: 87,
            lowRiskClients: 126,
            recentAlerts: [
                { id: 1, message: 'Unusual transaction pattern detected', date: '2023-08-21', severity: 'high' },
                { id: 2, message: 'Credit score change for Client #1234', date: '2023-08-20', severity: 'medium' },
                { id: 3, message: 'New client onboarded', date: '2023-08-19', severity: 'low' },
            ],
            creditScoreTrend: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
                values: [720, 735, 745, 760, 755, 770, 765, 780]
            },
            riskDistribution: {
                labels: ['High Risk', 'Medium Risk', 'Low Risk'],
                values: [32, 87, 126]
            }
        };
        }

        renderDashboard(dashboardData);
    } catch (error) {
        console.error('Error loading dashboard:', error);
        showError('Failed to load dashboard data');
    } finally {
        showLoading(false);
    }
}

function renderDashboard(data) {
    const rootEl = document.getElementById('viewRoot') || document.querySelector('.main-content');
    if (!rootEl) return;

    rootEl.innerHTML = `
        <div class="content-container">
        <div class="hero-header">
            <div class="hero-title">
                <h1>Dashboard</h1>
                <p class="text-muted mb-0">Overview of risk, clients, and alerts at a glance</p>
            </div>
            <div class="hero-actions">
                <button class="btn btn-primary" id="refreshDashboard">
                    <i class="bi bi-arrow-clockwise"></i> Refresh
                </button>
            </div>
        </div>

        <div class="row g-4 mb-4">
            <!-- Risk Score Card -->
            <div class="col-md-4">
                <div class="card h-100">
                    <div class="card-body text-center">
                        <h5 class="card-title">Credit Risk Score</h5>
                        <div class="risk-score-display">
                            <div class="score-circle">
                                <div class="score-value">${data.riskScore}</div>
                                <div class="score-label">${data.riskLevel} Risk</div>
                            </div>
                        </div>
                        <p class="text-muted mt-3">Last updated: ${new Date().toLocaleDateString()}</p>
                    </div>
                </div>
            </div>

            <!-- Client Overview -->
            <div class="col-md-8">
                <div class="card h-100">
                    <div class="card-body">
                        <h5 class="card-title">Client Overview</h5>
                        <div class="row text-center mt-3">
                            <div class="col-4">
                                <div class="stat-value">${data.totalClients}</div>
                                <div class="stat-label">Total Clients</div>
                            </div>
                            <div class="col-4">
                                <div class="stat-value text-warning">${data.highRiskClients}</div>
                                <div class="stat-label">High Risk</div>
                            </div>
                            <div class="col-4">
                                <div class="stat-value text-success">${data.lowRiskClients}</div>
                                <div class="stat-label">Low Risk</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="row g-4 mb-4">
            <!-- Credit Score Trend -->
            <div class="col-md-8">
                <div class="card h-100">
                    <div class="card-body">
                        <h5 class="card-title">Credit Score Trend</h5>
                        <div class="chart-container">
                            <canvas id="creditScoreChart"></canvas>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Risk Distribution -->
            <div class="col-md-4">
                <div class="card h-100">
                    <div class="card-body">
                        <h5 class="card-title">Risk Distribution</h5>
                        <div class="chart-container-sm">
                            <canvas id="riskDistributionChart"></canvas>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Recent Alerts -->
        <div class="card">
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h5 class="card-title mb-0">Recent Alerts</h5>
                    <a href="#" class="btn btn-sm btn-outline-primary" data-route="reports">View All</a>
                </div>
                <div class="table-responsive">
                    <table class="table table-hover">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Message</th>
                                <th>Date</th>
                                <th>Severity</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.recentAlerts.map(alert => `
                                <tr>
                                    <td>#${alert.id}</td>
                                    <td>${alert.message}</td>
                                    <td>${alert.date}</td>
                                    <td>
                                        <span class="badge bg-${getSeverityClass(alert.severity)}">
                                            ${alert.severity.charAt(0).toUpperCase() + alert.severity.slice(1)}
                                        </span>
                                    </td>
                                    <td>
                                        <button class="btn btn-sm btn-outline-primary">View</button>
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
    renderCreditScoreChart(data.creditScoreTrend);
    renderRiskDistributionChart(data.riskDistribution);

    // Add event listeners
    document.getElementById('refreshDashboard')?.addEventListener('click', loadDashboard);
}

function renderCreditScoreChart(data) {
    const ctx = document.getElementById('creditScoreChart')?.getContext('2d');
    if (!ctx) return;

    // Theme color helper from CSS variables
    const tc = (name, alpha = 1) => {
        const v = getComputedStyle(document.documentElement)
            .getPropertyValue(`--${name}-rgb`).trim() || '99, 102, 241';
        return alpha < 1 ? `rgba(${v}, ${alpha})` : `rgb(${v})`;
    };

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Credit Score',
                data: data.values,
                borderColor: tc('danger'),
                backgroundColor: tc('danger', 0.12),
                tension: 0.4,
                fill: true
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
                    beginAtZero: false,
                    min: 700,
                    max: 800
                }
            }
        }
    });
}

function renderRiskDistributionChart(data) {
    const ctx = document.getElementById('riskDistributionChart')?.getContext('2d');
    if (!ctx) return;

    const tc = (name, alpha = 1) => {
        const v = getComputedStyle(document.documentElement)
            .getPropertyValue(`--${name}-rgb`).trim() || '99, 102, 241';
        return alpha < 1 ? `rgba(${v}, ${alpha})` : `rgb(${v})`;
    };

    const backgroundColors = [
        tc('danger', 0.75),   // High risk
        tc('warning', 0.75),  // Medium risk
        tc('success', 0.75)   // Low risk
    ];

    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: data.labels,
            datasets: [{
                data: data.values,
                backgroundColor: backgroundColors,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

function getSeverityClass(severity) {
    switch (severity.toLowerCase()) {
        case 'high': return 'danger';
        case 'medium': return 'warning';
        case 'low': return 'success';
        default: return 'secondary';
    }
}

// Make available globally
window.loadDashboard = loadDashboard;
