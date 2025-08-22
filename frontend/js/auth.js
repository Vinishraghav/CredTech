// Authentication functions

// Check if user is logged in
document.addEventListener('DOMContentLoaded', function() {
    // Check for auth token
    const token = localStorage.getItem('authToken');
    
    // If token exists and we're on login page, redirect to dashboard
    if (token && window.location.pathname.includes('login.html')) {
        window.location.href = 'index.html';
    }
    // If no token and we're not on login page, redirect to login
    else if (!token && !window.location.pathname.includes('login.html')) {
        window.location.href = 'login.html';
    }
    
    // Set up login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
});

// Handle login form submission
async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorElement = document.getElementById('loginError');
    
    try {
        // In a real app, you would make an API call to authenticate
        // For demo purposes, we'll use a simple check
        if (username === 'admin' && password === 'admin123') {
            // Simulate API call
            const response = await mockLogin(username, password);
            
            // Save token to localStorage
            localStorage.setItem('authToken', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));
            
            // Redirect to dashboard
            window.location.href = 'index.html';
        } else {
            // Show error message
            errorElement.classList.remove('d-none');
        }
    } catch (error) {
        console.error('Login error:', error);
        errorElement.textContent = 'An error occurred during login. Please try again.';
        errorElement.classList.remove('d-none');
    }
}

// Mock login function (replace with actual API call)
function mockLogin(username, password) {
    return new Promise((resolve) => {
        // Simulate API delay
        setTimeout(() => {
            resolve({
                token: 'mock-jwt-token',
                user: {
                    id: 1,
                    username: username,
                    email: 'admin@credrisk.com',
                    role: 'admin'
                }
            });
        }, 1000);
    });
}

// Logout function
function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

// Check if user is authenticated
function isAuthenticated() {
    return !!localStorage.getItem('authToken');
}

// Get current user
function getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
}

// Export functions for use in other files
window.auth = window.auth || {
    logout,
    isAuthenticated,
    getCurrentUser
};
