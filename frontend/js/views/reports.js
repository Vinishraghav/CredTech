// Reports View
// Simple date formatter (MMM D, YYYY)
function formatDate(date) {
    try {
        const d = new Date(date);
        return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
        return date;
    }
}

// Sample report data - in a real app, this would come from an API
const reportsData = [
    {
        id: 1,
        title: 'Monthly Risk Assessment',
        type: 'Risk',
        status: 'Completed',
        date: '2023-08-21',
        generatedBy: 'System',
        size: '2.4 MB',
        format: 'PDF'
    },
    {
        id: 2,
        title: 'Client Portfolio Analysis',
        type: 'Analysis',
        status: 'Completed',
        date: '2023-08-15',
        generatedBy: 'John Doe',
        size: '1.8 MB',
        format: 'PDF'
    },
    {
        id: 3,
        title: 'Credit Score Distribution',
        type: 'Analytics',
        status: 'Completed',
        date: '2023-08-10',
        generatedBy: 'System',
        size: '3.1 MB',
        format: 'CSV'
    },
    {
        id: 4,
        title: 'Risk Exposure Report',
        type: 'Risk',
        status: 'Pending',
        date: '2023-08-05',
        generatedBy: 'Jane Smith',
        size: '4.2 MB',
        format: 'PDF'
    },
    {
        id: 5,
        title: 'Quarterly Financial Review',
        type: 'Financial',
        status: 'Failed',
        date: '2023-07-28',
        generatedBy: 'System',
        size: '0 MB',
        format: 'PDF',
        error: 'Data processing error'
    }
];

async function loadReports() {
    try {
        showLoading(true);
        
        // Try backend first; fall back to mock data if it fails
        let reports;
        try {
            if (window.api && typeof window.api.getReports === 'function') {
                reports = await window.api.getReports();
            }
        } catch (e) {
            console.warn('Falling back to mock reports data:', e);
        }
        
        if (!reports) {
            reports = reportsData;
        }
        
        renderReports(reports);
    } catch (error) {
        console.error('Error loading reports:', error);
        showError('Failed to load reports');
    } finally {
        showLoading(false);
    }
}

function renderReports(reports) {
    const rootEl = document.getElementById('viewRoot') || document.querySelector('.main-content');
    if (!rootEl) return;

    rootEl.innerHTML = `
        <div class="content-container">
        <div class="hero-header">
            <div class="hero-title">
                <h1>Reports</h1>
                <p class="text-muted mb-0">View and manage your credit risk reports</p>
            </div>
            <div class="hero-actions">
                <div class="input-group" style="max-width: 300px;">
                    <span class="input-group-text"><i class="bi bi-search"></i></span>
                    <input type="text" class="form-control" id="searchReports" placeholder="Search reports...">
                </div>
                <button class="btn btn-primary" id="generateReport">
                    <i class="bi bi-plus-lg"></i> New Report
                </button>
            </div>
        </div>

        <!-- Report Filters -->
        <div class="card mb-4">
            <div class="card-body">
                <div class="row g-3">
                    <div class="col-md-3">
                        <label class="form-label">Report Type</label>
                        <select class="form-select" id="filterType">
                            <option value="">All Types</option>
                            <option value="Risk">Risk</option>
                            <option value="Analysis">Analysis</option>
                            <option value="Financial">Financial</option>
                            <option value="Analytics">Analytics</option>
                        </select>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">Status</label>
                        <select class="form-select" id="filterStatus">
                            <option value="">All Statuses</option>
                            <option value="Completed">Completed</option>
                            <option value="Pending">Pending</option>
                            <option value="Failed">Failed</option>
                        </select>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">Date From</label>
                        <input type="date" class="form-control" id="dateFrom">
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">Date To</label>
                        <div class="input-group">
                            <input type="date" class="form-control" id="dateTo">
                            <button class="btn btn-outline-secondary" type="button" id="applyFilters">
                                <i class="bi bi-funnel"></i> Apply
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Reports Table -->
        <div class="card">
            <div class="card-body">
                <div class="table-responsive">
                    <table class="table table-hover align-middle" id="reportsTable">
                        <thead>
                            <tr>
                                <th>
                                    <div class="form-check">
                                        <input class="form-check-input" type="checkbox" id="selectAllReports">
                                    </div>
                                </th>
                                <th>Report Name</th>
                                <th>Type</th>
                                <th>Status</th>
                                <th>Date</th>
                                <th>Generated By</th>
                                <th>Size</th>
                                <th>Format</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${reports.map(report => `
                                <tr data-status="${report.status.toLowerCase()}">
                                    <td>
                                        <div class="form-check">
                                            <input class="form-check-input report-checkbox" type="checkbox" value="${report.id}">
                                        </div>
                                    </td>
                                    <td>
                                        <div class="d-flex align-items-center">
                                            <div class="report-icon me-2">
                                                <i class="bi ${getReportIcon(report.format)}"></i>
                                            </div>
                                            <div>
                                                <div class="fw-semibold">${report.title}</div>
                                                ${report.error ? `<div class="text-danger small">${report.error}</div>` : ''}
                                            </div>
                                        </div>
                                    </td>
                                    <td><span class="badge bg-secondary">${report.type}</span></td>
                                    <td><span class="badge ${getStatusBadgeClass(report.status)}">${report.status}</span></td>
                                    <td>${formatDate(report.date)}</td>
                                    <td>${report.generatedBy}</td>
                                    <td>${report.size}</td>
                                    <td>${report.format}</td>
                                    <td>
                                        <div class="btn-group btn-group-sm">
                                            <button class="btn btn-outline-primary" title="View" ${report.status !== 'Completed' ? 'disabled' : ''}>
                                                <i class="bi bi-eye"></i>
                                            </button>
                                            <button class="btn btn-outline-secondary" title="Download" ${report.status !== 'Completed' ? 'disabled' : ''}>
                                                <i class="bi bi-download"></i>
                                            </button>
                                            <button class="btn btn-outline-danger" title="Delete">
                                                <i class="bi bi-trash"></i>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>

                <!-- Table Footer -->
                <div class="d-flex justify-content-between align-items-center mt-3">
                    <div class="text-muted">
                        Showing <span id="showingCount">${reports.length}</span> of <span id="totalCount">${reports.length}</span> reports
                    </div>
                    <div class="d-flex align-items-center">
                        <div class="me-3">
                            <select class="form-select form-select-sm" style="width: auto;">
                                <option>10 per page</option>
                                <option>25 per page</option>
                                <option>50 per page</option>
                                <option>100 per page</option>
                            </select>
                        </div>
                        <nav aria-label="Reports pagination">
                            <ul class="pagination pagination-sm mb-0">
                                <li class="page-item disabled">
                                    <a class="page-link" href="#" tabindex="-1">Previous</a>
                                </li>
                                <li class="page-item active"><a class="page-link" href="#">1</a></li>
                                <li class="page-item"><a class="page-link" href="#">2</a></li>
                                <li class="page-item"><a class="page-link" href="#">3</a></li>
                                <li class="page-item">
                                    <a class="page-link" href="#">Next</a>
                                </li>
                            </ul>
                        </nav>
                    </div>
                </div>
            </div>
        </div>

        <!-- Report Actions Bar (shown when reports are selected) -->
        <div class="report-actions-bar" id="bulkActionsBar" style="display: none;">
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    <span id="selectedCount">0</span> reports selected
                </div>
                <div>
                    <button class="btn btn-sm btn-outline-secondary me-2" id="downloadSelected">
                        <i class="bi bi-download"></i> Download
                    </button>
                    <button class="btn btn-sm btn-outline-danger" id="deleteSelected">
                        <i class="bi bi-trash"></i> Delete
                    </button>
                </div>
            </div>
        </div>
        </div>
    `;

    // Initialize event listeners
    setupReportEventListeners();
}

function setupReportEventListeners() {
    // Select all checkbox
    const selectAllCheckbox = document.getElementById('selectAllReports');
    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', (e) => {
            const checkboxes = document.querySelectorAll('.report-checkbox');
            checkboxes.forEach(checkbox => {
                checkbox.checked = e.target.checked;
            });
            updateBulkActionsBar();
        });
    }

    // Individual report checkboxes
    document.querySelectorAll('.report-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', updateBulkActionsBar);
    });

    // Bulk action buttons
    document.getElementById('downloadSelected')?.addEventListener('click', () => {
        const selectedIds = getSelectedReportIds();
        if (selectedIds.length > 0) {
            showToast(`Preparing to download ${selectedIds.length} reports...`, 'info');
            // In a real app, this would trigger a download
            setTimeout(() => {
                showToast('Download started!', 'success');
            }, 1000);
        }
    });

    document.getElementById('deleteSelected')?.addEventListener('click', () => {
        const selectedIds = getSelectedReportIds();
        if (selectedIds.length > 0) {
            if (confirm(`Are you sure you want to delete ${selectedIds.length} selected reports?`)) {
                showToast(`Deleting ${selectedIds.length} reports...`, 'info');
                // In a real app, this would call an API to delete the reports
                setTimeout(() => {
                    showToast('Reports deleted successfully!', 'success');
                    // Reload the reports
                    loadReports();
                }, 1000);
            }
        }
    });

    // Search functionality
    const searchInput = document.getElementById('searchReports');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const rows = document.querySelectorAll('#reportsTable tbody tr');
            
            let visibleCount = 0;
            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                const isVisible = text.includes(searchTerm);
                row.style.display = isVisible ? '' : 'none';
                if (isVisible) visibleCount++;
            });

            // Update showing count
            const showingCount = document.getElementById('showingCount');
            if (showingCount) {
                showingCount.textContent = visibleCount;
            }
        });
    }

    // Generate new report
    document.getElementById('generateReport')?.addEventListener('click', () => {
        // In a real app, this would open a modal to configure the new report
        showToast('Opening report generator...', 'info');
    });

    // Apply filters
    document.getElementById('applyFilters')?.addEventListener('click', () => {
        // In a real app, this would filter the reports based on the selected filters
        showToast('Applying filters...', 'info');
    });
}

function updateBulkActionsBar() {
    const selectedCount = getSelectedReportIds().length;
    const bulkActionsBar = document.getElementById('bulkActionsBar');
    const selectedCountEl = document.getElementById('selectedCount');
    
    if (bulkActionsBar && selectedCountEl) {
        if (selectedCount > 0) {
            bulkActionsBar.style.display = 'block';
            selectedCountEl.textContent = selectedCount;
        } else {
            bulkActionsBar.style.display = 'none';
        }
    }
}

function getSelectedReportIds() {
    const checkboxes = document.querySelectorAll('.report-checkbox:checked');
    return Array.from(checkboxes).map(checkbox => checkbox.value);
}

function getReportIcon(format) {
    switch (format.toLowerCase()) {
        case 'pdf': return 'bi-file-earmark-pdf';
        case 'csv': return 'bi-file-earmark-spreadsheet';
        case 'xlsx': return 'bi-file-earmark-excel';
        case 'docx': return 'bi-file-earmark-word';
        default: return 'bi-file-earmark';
    }
}

function getStatusBadgeClass(status) {
    switch (status.toLowerCase()) {
        case 'completed': return 'bg-success';
        case 'pending': return 'bg-warning text-dark';
        case 'failed': return 'bg-danger';
        default: return 'bg-secondary';
    }
}

// Make available globally
window.loadReports = loadReports;
