// Settings View
async function loadSettings() {
    try {
        showLoading(true);
        
        // Try backend first; fall back to defaults if it fails
        let settingsData;
        try {
            if (window.api && typeof window.api.getSettings === 'function') {
                settingsData = await window.api.getSettings();
            }
        } catch (e) {
            console.warn('Falling back to mock settings data:', e);
        }

        if (!settingsData) {
            settingsData = {
            profile: {
                firstName: 'John',
                lastName: 'Doe',
                email: 'john.doe@example.com',
                phone: '+1 (555) 123-4567',
                jobTitle: 'Risk Analyst',
                department: 'Risk Management',
                timezone: 'America/New_York',
                avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=random'
            },
            preferences: {
                theme: 'light',
                notifications: {
                    email: true,
                    push: true,
                    sms: false,
                    reportReady: true,
                    riskAlerts: true,
                    weeklySummary: true
                },
                dashboardView: 'standard',
                itemsPerPage: 25,
                dateFormat: 'MM/DD/YYYY',
                timeFormat: '12h'
            },
            security: {
                twoFactorAuth: true,
                lastLogin: '2023-08-21T14:30:00Z',
                loginHistory: [
                    { date: '2023-08-21T14:30:00Z', ip: '192.168.1.1', location: 'New York, US', device: 'Chrome on Windows' },
                    { date: '2023-08-20T09:15:00Z', ip: '192.168.1.1', location: 'New York, US', device: 'Chrome on Windows' },
                    { date: '2023-08-19T18:45:00Z', ip: '203.0.113.45', location: 'Remote (VPN)', device: 'Firefox on Mac' }
                ]
            },
            integration: {
                apiKey: 'sk_test_51N...',
                webhookUrl: 'https://your-webhook-url.com/endpoint',
                connectedServices: [
                    { name: 'Slack', connected: true, lastSync: '2023-08-21T10:15:00Z' },
                    { name: 'Microsoft Teams', connected: true, lastSync: '2023-08-20T16:30:00Z' },
                    { name: 'Google Workspace', connected: false }
                ]
            }
        };
        }

        renderSettings(settingsData);
    } catch (error) {
        console.error('Error loading settings:', error);
        showError('Failed to load settings');
    } finally {
        showLoading(false);
    }
}

function renderSettings(data) {
    const rootEl = document.getElementById('viewRoot') || document.querySelector('.main-content');
    if (!rootEl) return;

    rootEl.innerHTML = `
        <div class="content-container">
        <div class="hero-header">
            <div class="hero-title">
                <h1>Settings</h1>
                <p class="text-muted mb-0">Manage your account and application preferences</p>
            </div>
            <div class="hero-actions"></div>
        </div>

        <div class="row">
            <!-- Left Navigation -->
            <div class="col-lg-3">
                <div class="nav flex-column nav-pills" id="settingsTabs" role="tablist">
                    <button class="nav-link active" id="profile-tab" data-bs-toggle="pill" data-bs-target="#profile" type="button" role="tab">
                        <i class="bi bi-person me-2"></i> Profile
                    </button>
                    <button class="nav-link" id="preferences-tab" data-bs-toggle="pill" data-bs-target="#preferences" type="button" role="tab">
                        <i class="bi bi-gear me-2"></i> Preferences
                    </button>
                    <button class="nav-link" id="security-tab" data-bs-toggle="pill" data-bs-target="#security" type="button" role="tab">
                        <i class="bi bi-shield-lock me-2"></i> Security
                    </button>
                    <button class="nav-link" id="integrations-tab" data-bs-toggle="pill" data-bs-target="#integrations" type="button" role="tab">
                        <i class="bi bi-puzzle me-2"></i> Integrations
                    </button>
                    <button class="nav-link" id="billing-tab" data-bs-toggle="pill" data-bs-target="#billing" type="button" role="tab">
                        <i class="bi bi-credit-card me-2"></i> Billing
                    </button>
                </div>
            </div>

            <!-- Tab Content -->
            <div class="col-lg-9">
                <div class="tab-content" id="settingsTabContent">
                    <!-- Profile Tab -->
                    <div class="tab-pane fade show active" id="profile" role="tabpanel">
                        <div class="card">
                            <div class="card-body">
                                <h5 class="card-title">Profile Information</h5>
                                <p class="text-muted">Update your account's profile information and email address.</p>
                                
                                <form id="profileForm">
                                    <div class="row mb-3">
                                        <div class="col-md-6 mb-3">
                                            <label class="form-label">First Name</label>
                                            <input type="text" class="form-control" value="${data.profile.firstName}">
                                        </div>
                                        <div class="col-md-6 mb-3">
                                            <label class="form-label">Last Name</label>
                                            <input type="text" class="form-control" value="${data.profile.lastName}">
                                        </div>
                                    </div>
                                    
                                    <div class="mb-3">
                                        <label class="form-label">Email</label>
                                        <input type="email" class="form-control" value="${data.profile.email}">
                                    </div>
                                    
                                    <div class="row mb-3">
                                        <div class="col-md-6 mb-3">
                                            <label class="form-label">Job Title</label>
                                            <input type="text" class="form-control" value="${data.profile.jobTitle}">
                                        </div>
                                        <div class="col-md-6 mb-3">
                                            <label class="form-label">Department</label>
                                            <input type="text" class="form-control" value="${data.profile.department}">
                                        </div>
                                    </div>
                                    
                                    <div class="mb-3">
                                        <label class="form-label">Phone Number</label>
                                        <input type="tel" class="form-control" value="${data.profile.phone}">
                                    </div>
                                    
                                    <div class="mb-3">
                                        <label class="form-label">Timezone</label>
                                        <select class="form-select">
                                            <option ${data.profile.timezone === 'America/New_York' ? 'selected' : ''} value="America/New_York">(GMT-05:00) Eastern Time</option>
                                            <option ${data.profile.timezone === 'America/Chicago' ? 'selected' : ''} value="America/Chicago">(GMT-06:00) Central Time</option>
                                            <option ${data.profile.timezone === 'America/Denver' ? 'selected' : ''} value="America/Denver">(GMT-07:00) Mountain Time</option>
                                            <option ${data.profile.timezone === 'America/Los_Angeles' ? 'selected' : ''} value="America/Los_Angeles">(GMT-08:00) Pacific Time</option>
                                        </select>
                                    </div>
                                    
                                    <div class="d-flex justify-content-end">
                                        <button type="button" class="btn btn-primary">Save Changes</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Preferences Tab -->
                    <div class="tab-pane fade" id="preferences" role="tabpanel">
                        <div class="card">
                            <div class="card-body">
                                <h5 class="card-title">Display Preferences</h5>
                                <p class="text-muted">Customize how the application looks and behaves.</p>
                                
                                <form id="preferencesForm">
                                    <div class="mb-4">
                                        <h6 class="mb-3">Theme</h6>
                                        <div class="form-check form-check-inline">
                                            <input class="form-check-input" type="radio" name="theme" id="lightTheme" value="light" ${data.preferences.theme === 'light' ? 'checked' : ''}>
                                            <label class="form-check-label" for="lightTheme">Light</label>
                                        </div>
                                        <div class="form-check form-check-inline">
                                            <input class="form-check-input" type="radio" name="theme" id="darkTheme" value="dark" ${data.preferences.theme === 'dark' ? 'checked' : ''}>
                                            <label class="form-check-label" for="darkTheme">Dark</label>
                                        </div>
                                        <div class="form-check form-check-inline">
                                            <input class="form-check-input" type="radio" name="theme" id="systemTheme" value="system" ${data.preferences.theme === 'system' ? 'checked' : ''}>
                                            <label class="form-check-label" for="systemTheme">System Default</label>
                                        </div>
                                    </div>
                                    
                                    <div class="mb-4">
                                        <h6 class="mb-3">Dashboard View</h6>
                                        <select class="form-select" style="max-width: 300px;">
                                            <option value="standard" ${data.preferences.dashboardView === 'standard' ? 'selected' : ''}>Standard View</option>
                                            <option value="compact" ${data.preferences.dashboardView === 'compact' ? 'selected' : ''}>Compact View</option>
                                            <option value="detailed" ${data.preferences.dashboardView === 'detailed' ? 'selected' : ''}>Detailed View</option>
                                        </select>
                                    </div>
                                    
                                    <div class="mb-4">
                                        <h6 class="mb-3">Items Per Page</h6>
                                        <select class="form-select" style="max-width: 150px;">
                                            <option ${data.preferences.itemsPerPage === 10 ? 'selected' : ''}>10</option>
                                            <option ${data.preferences.itemsPerPage === 25 ? 'selected' : ''}>25</option>
                                            <option ${data.preferences.itemsPerPage === 50 ? 'selected' : ''}>50</option>
                                            <option ${data.preferences.itemsPerPage === 100 ? 'selected' : ''}>100</option>
                                        </select>
                                    </div>
                                    
                                    <div class="d-flex justify-content-end">
                                        <button type="button" class="btn btn-primary">Save Preferences</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                        
                        <div class="card mt-4">
                            <div class="card-body">
                                <h5 class="card-title">Notification Preferences</h5>
                                <p class="text-muted">Choose how you want to receive notifications.</p>
                                
                                <form id="notificationForm">
                                    <div class="table-responsive">
                                        <table class="table table-borderless">
                                            <thead>
                                                <tr>
                                                    <th>Notification Type</th>
                                                    <th class="text-center">Email</th>
                                                    <th class="text-center">Push</th>
                                                    <th class="text-center">SMS</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr>
                                                    <td>Report Generation Complete</td>
                                                    <td class="text-center">
                                                        <input type="checkbox" class="form-check-input" ${data.preferences.notifications.reportReady && data.preferences.notifications.email ? 'checked' : ''}>
                                                    </td>
                                                    <td class="text-center">
                                                        <input type="checkbox" class="form-check-input" ${data.preferences.notifications.reportReady && data.preferences.notifications.push ? 'checked' : ''}>
                                                    </td>
                                                    <td class="text-center">
                                                        <input type="checkbox" class="form-check-input" ${data.preferences.notifications.reportReady && data.preferences.notifications.sms ? 'checked' : ''}>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>Risk Alerts</td>
                                                    <td class="text-center">
                                                        <input type="checkbox" class="form-check-input" ${data.preferences.notifications.riskAlerts && data.preferences.notifications.email ? 'checked' : ''}>
                                                    </td>
                                                    <td class="text-center">
                                                        <input type="checkbox" class="form-check-input" ${data.preferences.notifications.riskAlerts && data.preferences.notifications.push ? 'checked' : ''}>
                                                    </td>
                                                    <td class="text-center">
                                                        <input type="checkbox" class="form-check-input" ${data.preferences.notifications.riskAlerts && data.preferences.notifications.sms ? 'checked' : ''}>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>Weekly Summary</td>
                                                    <td class="text-center">
                                                        <input type="checkbox" class="form-check-input" ${data.preferences.notifications.weeklySummary && data.preferences.notifications.email ? 'checked' : ''}>
                                                    </td>
                                                    <td class="text-center">
                                                        <input type="checkbox" class="form-check-input" ${data.preferences.notifications.weeklySummary && data.preferences.notifications.push ? 'checked' : ''}>
                                                    </td>
                                                    <td class="text-center">
                                                        <input type="checkbox" class="form-check-input" ${data.preferences.notifications.weeklySummary && data.preferences.notifications.sms ? 'checked' : ''}>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                    
                                    <div class="d-flex justify-content-end">
                                        <button type="button" class="btn btn-primary">Save Notification Settings</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Security Tab -->
                    <div class="tab-pane fade" id="security" role="tabpanel">
                        <div class="card">
                            <div class="card-body">
                                <h5 class="card-title">Security Settings</h5>
                                <p class="text-muted">Manage your account security settings.</p>
                                
                                <div class="mb-4">
                                    <h6>Two-Factor Authentication</h6>
                                    <div class="d-flex justify-content-between align-items-center">
                                        <div>
                                            <p class="mb-0">Add an extra layer of security to your account</p>
                                            <small class="text-muted">${data.security.twoFactorAuth ? 'Enabled' : 'Disabled'}</small>
                                        </div>
                                        <button class="btn ${data.security.twoFactorAuth ? 'btn-outline-danger' : 'btn-outline-primary'}" type="button">
                                            ${data.security.twoFactorAuth ? 'Disable 2FA' : 'Enable 2FA'}
                                        </button>
                                    </div>
                                </div>
                                
                                <div class="mb-4">
                                    <h6>Change Password</h6>
                                    <form id="changePasswordForm">
                                        <div class="mb-3">
                                            <label class="form-label">Current Password</label>
                                            <input type="password" class="form-control">
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">New Password</label>
                                            <input type="password" class="form-control">
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">Confirm New Password</label>
                                            <input type="password" class="form-control">
                                        </div>
                                        <div class="d-flex justify-content-end">
                                            <button type="button" class="btn btn-primary">Update Password</button>
                                        </div>
                                    </form>
                                </div>
                                
                                <div>
                                    <h6>Login History</h6>
                                    <p class="text-muted">Review recent login activity on your account.</p>
                                    
                                    <div class="table-responsive">
                                        <table class="table table-sm">
                                            <thead>
                                                <tr>
                                                    <th>Date & Time</th>
                                                    <th>IP Address</th>
                                                    <th>Location</th>
                                                    <th>Device</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                ${data.security.loginHistory.map(login => `
                                                    <tr>
                                                        <td>${new Date(login.date).toLocaleString()}</td>
                                                        <td>${login.ip}</td>
                                                        <td>${login.location}</td>
                                                        <td>${login.device}</td>
                                                    </tr>
                                                `).join('')}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Integrations Tab -->
                    <div class="tab-pane fade" id="integrations" role="tabpanel">
                        <div class="card">
                            <div class="card-body">
                                <h5 class="card-title">Connected Services</h5>
                                <p class="text-muted">Manage your third-party integrations.</p>
                                
                                <div class="list-group mb-4">
                                    ${data.integration.connectedServices.map(service => `
                                        <div class="list-group-item">
                                            <div class="d-flex justify-content-between align-items-center">
                                                <div>
                                                    <h6 class="mb-0">${service.name}</h6>
                                                    ${service.connected ? 
                                                        `<small class="text-muted">Last synced: ${new Date(service.lastSync).toLocaleString()}</small>` : 
                                                        '<small class="text-muted">Not connected</small>'
                                                    }
                                                </div>
                                                <button class="btn btn-sm ${service.connected ? 'btn-outline-danger' : 'btn-outline-primary'}">
                                                    ${service.connected ? 'Disconnect' : 'Connect'}
                                                </button>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                                
                                <h5 class="mt-5 mb-3">API Access</h5>
                                <div class="mb-3">
                                    <label class="form-label">API Key</label>
                                    <div class="input-group">
                                        <input type="text" class="form-control" value="${data.integration.apiKey}" readonly>
                                        <button class="btn btn-outline-secondary" type="button" id="copyApiKey">
                                            <i class="bi bi-clipboard"></i>
                                        </button>
                                        <button class="btn btn-outline-danger" type="button" id="regenerateApiKey">
                                            <i class="bi bi-arrow-repeat"></i>
                                        </button>
                                    </div>
                                    <div class="form-text">Keep your API key secure and don't share it with anyone.</div>
                                </div>
                                
                                <div class="mb-3">
                                    <label class="form-label">Webhook URL</label>
                                    <div class="input-group">
                                        <input type="text" class="form-control" value="${data.integration.webhookUrl}">
                                        <button class="btn btn-outline-secondary" type="button" id="testWebhook">
                                            Test
                                        </button>
                                    </div>
                                    <div class="form-text">URL to receive webhook events</div>
                                </div>
                                
                                <div class="d-flex justify-content-end">
                                    <button type="button" class="btn btn-primary">Save Changes</button>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Billing Tab -->
                    <div class="tab-pane fade" id="billing" role="tabpanel">
                        <div class="card">
                            <div class="card-body">
                                <h5 class="card-title">Billing Information</h5>
                                <p class="text-muted">Manage your subscription and payment methods.</p>
                                
                                <div class="alert alert-info">
                                    <i class="bi bi-info-circle me-2"></i>
                                    You're currently on the <strong>Enterprise</strong> plan. Next billing date: <strong>September 21, 2023</strong>
                                </div>
                                
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="card mb-4">
                                            <div class="card-body">
                                                <h6>Payment Method</h6>
                                                <div class="d-flex align-items-center mt-3">
                                                    <i class="bi bi-credit-card-2-back fs-4 me-3"></i>
                                                    <div>
                                                        <div>Visa ending in 4242</div>
                                                        <small class="text-muted">Expires 12/25</small>
                                                    </div>
                                                    <button class="btn btn-sm btn-outline-primary ms-auto">
                                                        Change
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div class="col-md-6">
                                        <div class="card">
                                            <div class="card-body">
                                                <h6>Billing Address</h6>
                                                <address class="mt-3 mb-0">
                                                    123 Business St.<br>
                                                    Suite 100<br>
                                                    New York, NY 10001<br>
                                                    United States
                                                </address>
                                                <button class="btn btn-sm btn-outline-primary mt-3">
                                                    Update Address
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <h5 class="mt-5 mb-3">Billing History</h5>
                                <div class="table-responsive">
                                    <table class="table table-sm">
                                        <thead>
                                            <tr>
                                                <th>Date</th>
                                                <th>Description</th>
                                                <th>Amount</th>
                                                <th>Status</th>
                                                <th>Invoice</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td>Jul 21, 2023</td>
                                                <td>Monthly Subscription</td>
                                                <td>$199.00</td>
                                                <td><span class="badge bg-success">Paid</span></td>
                                                <td><a href="#">Download</a></td>
                                            </tr>
                                            <tr>
                                                <td>Jun 21, 2023</td>
                                                <td>Monthly Subscription</td>
                                                <td>$199.00</td>
                                                <td><span class="badge bg-success">Paid</span></td>
                                                <td><a href="#">Download</a></td>
                                            </tr>
                                            <tr>
                                                <td>May 21, 2023</td>
                                                <td>Monthly Subscription</td>
                                                <td>$199.00</td>
                                                <td><span class="badge bg-success">Paid</span></td>
                                                <td><a href="#">Download</a></td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        </div>
    `;

    // Initialize event listeners
    setupSettingsEventListeners();

    // Deep-linking: activate tab from hash query (e.g., #settings?tab=profile)
    try {
        const hash = window.location.hash || '';
        const [, query = ''] = hash.split('?');
        const params = new URLSearchParams(query);
        const tab = (params.get('tab') || '').toLowerCase();
        const map = {
            profile: 'profile-tab',
            preferences: 'preferences-tab',
            security: 'security-tab',
            integrations: 'integrations-tab',
            billing: 'billing-tab',
        };
        const targetId = map[tab];
        if (targetId) {
            const btn = document.getElementById(targetId);
            if (btn) {
                if (window.bootstrap && window.bootstrap.Tab) {
                    const instance = window.bootstrap.Tab.getOrCreateInstance(btn);
                    instance.show();
                } else {
                    btn.click();
                }
            }
        }
    } catch (_) { /* no-op */ }
}

function setupSettingsEventListeners() {
    // Copy API key to clipboard
    document.getElementById('copyApiKey')?.addEventListener('click', () => {
        const apiKeyInput = document.querySelector('input[readonly]');
        if (apiKeyInput) {
            apiKeyInput.select();
            document.execCommand('copy');
            showToast('API key copied to clipboard!', 'success');
        }
    });

    // Regenerate API key
    document.getElementById('regenerateApiKey')?.addEventListener('click', () => {
        if (confirm('Are you sure you want to regenerate your API key? Any applications using the current key will stop working.')) {
            // In a real app, this would call an API to regenerate the key
            showToast('Generating new API key...', 'info');
            setTimeout(() => {
                showToast('New API key generated!', 'success');
            }, 1500);
        }
    });

    // Test webhook
    document.getElementById('testWebhook')?.addEventListener('click', () => {
        showToast('Sending test webhook...', 'info');
        // In a real app, this would call an API to test the webhook
        setTimeout(() => {
            showToast('Webhook test successful!', 'success');
        }, 1500);
    });

    // Theme switcher
    const themeRadios = document.querySelectorAll('input[name="theme"]');
    themeRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.checked) {
                const theme = e.target.value; // 'light' | 'dark' | 'system'
                try { localStorage.setItem('theme', theme); } catch (_) { /* no-op */ }
                if (typeof window.applyThemePref === 'function') {
                    window.applyThemePref(theme);
                } else {
                    // Fallback
                    document.documentElement.setAttribute('data-bs-theme', theme === 'dark' ? 'dark' : theme === 'light' ? 'light' : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
                }
                showToast('Theme preference saved!', 'success');
            }
        });
    });
    // Sync radios to saved preference on load
    try {
        const savedTheme = localStorage.getItem('theme') || 'system';
        const savedRadio = document.querySelector(`input[name="theme"][value="${savedTheme}"]`);
        if (savedRadio) savedRadio.checked = true;
    } catch (_) { /* no-op */ }

    // Form submissions
    document.querySelectorAll('form').forEach(form => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const settings = collectSettingsFromDOM();
            if (window.api && typeof window.api.updateSettings === 'function') {
                try {
                    showToast('Saving settings...', 'info');
                    await window.api.updateSettings(settings);
                    showToast('Settings saved successfully!', 'success');
                } catch (err) {
                    console.error('Failed to save settings', err);
                    showError('Failed to save settings');
                }
            } else {
                // Fallback demo behavior
                showToast('Settings saved locally (demo).', 'success');
            }
        });
    });

    // Initialize tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
}

// Make available globally
window.loadSettings = loadSettings;
