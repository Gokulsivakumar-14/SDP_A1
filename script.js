/* 
  Figma-Style Library Management System 
  Shared Logic (Theme, Menu, Toasts)
*/

// --- State Management for Books (Mock Data) ---
// We will check if 'libraryBooks' exists in localStorage, if not use default
const defaultBooks = [
    { id: 'B001', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Classic', status: 'Available', rating: 4.8 },
    { id: 'B002', title: 'Clean Code', author: 'Robert C. Martin', category: 'Tech', status: 'Issued', rating: 5.0 },
    { id: 'B003', title: 'Atomic Habits', author: 'James Clear', category: 'Self-Help', status: 'Available', rating: 4.9 },
    { id: 'B004', title: '1984', author: 'George Orwell', category: 'Classic', status: 'Available', rating: 4.7 },
    { id: 'B005', title: 'The Pragmatic Programmer', author: 'Andrew Hunt', category: 'Tech', status: 'Available', rating: 4.9 },
    { id: 'B006', title: 'Deep Work', author: 'Cal Newport', category: 'Productivity', status: 'Issued', rating: 4.6 }
];

function getBooks() {
    const stored = localStorage.getItem('libraryBooks');
    return stored ? JSON.parse(stored) : defaultBooks;
}

function saveBooks(books) {
    localStorage.setItem('libraryBooks', JSON.stringify(books));
}

// --- Theme Toggle ---
document.addEventListener('DOMContentLoaded', () => {
    const themeBtn = document.getElementById('theme-toggle');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');
    const body = document.body;

    // Check saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        body.setAttribute('data-theme', savedTheme);
        updateThemeIcon(savedTheme);
    }

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const currentTheme = body.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            body.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcon(newTheme);
        });
    }

    // Mobile Menu
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            const icon = hamburger.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }

    // Global Initialization calls for specific pages
    initCatalogue();
    initRegistration();
    initBorrow();
    initReturn();
    initDashboard();
    initRecommend();
});

// --- Book Catalogue Logic ---
function initCatalogue() {
    const tableBody = document.getElementById('books-table-body');
    const searchInput = document.getElementById('catalogue-search');
    const noResults = document.getElementById('no-results');

    if (!tableBody) return;

    const books = getBooks();

    function renderTable(data) {
        tableBody.innerHTML = '';
        if (data.length === 0) {
            noResults.style.display = 'block';
        } else {
            noResults.style.display = 'none';
            data.forEach(book => {
                const row = document.createElement('tr');
                const statusClass = book.status === 'Available' ? 'success' : 'warning';
                row.innerHTML = `
                    <td><span style="font-family: monospace; color: var(--text-muted);">#${book.id}</span></td>
                    <td style="font-weight: 500;">${book.title}</td>
                    <td>${book.author}</td>
                    <td><span class="badge" style="background: rgba(99, 102, 241, 0.1); color: var(--primary-color);">${book.category}</span></td>
                    <td><div style="color: #f59e0b;"><i class="fas fa-star"></i> ${book.rating}</div></td>
                    <td><span class="badge ${statusClass}">${book.status}</span></td>
                `;
                tableBody.appendChild(row);
            });
        }
    }

    // Initial Render
    renderTable(books);

    // Search Filter
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const filtered = books.filter(book =>
                book.title.toLowerCase().includes(term) ||
                book.author.toLowerCase().includes(term) ||
                book.category.toLowerCase().includes(term) ||
                book.id.toLowerCase().includes(term)
            );
            renderTable(filtered);
        });
    }
}

// --- Registration Logic ---
function initRegistration() {
    const form = document.getElementById('register-form');
    if (!form) return;

    const emailInput = document.getElementById('reg-email');
    const passInput = document.getElementById('reg-pass');
    const confirmInput = document.getElementById('reg-confirm');
    const emailError = document.getElementById('email-error');
    const passError = document.getElementById('pass-error');

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        let isValid = true;

        // Email Validation
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(emailInput.value)) {
            emailError.style.display = 'block';
            isValid = false;
        } else {
            emailError.style.display = 'none';
        }

        // Password Match Validation
        if (passInput.value.length < 8) {
            showToast('Password must be at least 8 chars', 'error');
            isValid = false;
        } else if (passInput.value !== confirmInput.value) {
            passError.style.display = 'block';
            isValid = false;
        } else {
            passError.style.display = 'none';
        }

        if (isValid) {
            // Fake Success
            showToast('Account created successfully! Redirecting...', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
        }
    });
}

// --- Borrow Book Logic ---
function initBorrow() {
    const form = document.getElementById('borrow-form');
    if (!form) return;

    const bookSelect = document.getElementById('borrow-book-select');
    const borrowDate = document.getElementById('borrow-date');
    const returnDate = document.getElementById('return-date');
    const dateError = document.getElementById('date-error');

    // Populate Select
    const books = getBooks();
    books.filter(b => b.status === 'Available').forEach(book => {
        const option = document.createElement('option');
        option.value = book.id;
        option.textContent = `${book.title} (${book.author})`;
        bookSelect.appendChild(option);
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const bDate = new Date(borrowDate.value);
        const rDate = new Date(returnDate.value);

        if (rDate <= bDate) {
            dateError.style.display = 'block';
            showToast('Return date must be after borrow date', 'error');
            return;
        }

        dateError.style.display = 'none';

        // Update Book Status (Mock)
        const selectedId = bookSelect.value;
        const bookIndex = books.findIndex(b => b.id === selectedId);
        if (bookIndex > -1) {
            books[bookIndex].status = 'Issued';
            saveBooks(books);
            showToast(`Successfully borrowed "${books[bookIndex].title}"`, 'success');

            // Refresh Options
            setTimeout(() => {
                window.location.reload();
            }, 1500);
        }
    });
}

// --- Return Book Logic ---
function initReturn() {
    const form = document.getElementById('return-form');
    const modal = document.getElementById('confirm-modal');
    if (!form || !modal) return;

    const idInput = document.getElementById('return-id');
    const modalId = document.getElementById('modal-book-id');
    const confirmBtn = document.getElementById('confirm-return-btn');
    const cancelBtn = document.getElementById('cancel-return');

    let pendingId = null;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        pendingId = idInput.value.trim();

        // Check if book exists and is issued
        const books = getBooks();
        const book = books.find(b => b.id === pendingId);

        if (!book) {
            showToast('Book ID not found', 'error');
            return;
        }

        if (book.status === 'Available') {
            showToast('This book is already in the library', 'warning');
            return;
        }

        modalId.textContent = pendingId;
        modal.style.display = 'flex';
    });

    cancelBtn.addEventListener('click', () => {
        modal.style.display = 'none';
        pendingId = null;
    });

    confirmBtn.addEventListener('click', () => {
        const books = getBooks();
        const bookIndex = books.findIndex(b => b.id === pendingId);

        if (bookIndex > -1) {
            books[bookIndex].status = 'Available';
            saveBooks(books);
            showToast('Book returned successfully!', 'success');
            modal.style.display = 'none';
            form.reset();
        }
    });

    // Close on outside click
    window.onclick = function (event) {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    }
}

// --- Librarian Dashboard Logic ---
function initDashboard() {
    const tableBody = document.getElementById('dashboard-table-body');
    if (!tableBody) return;

    const books = getBooks();
    const issuedBooks = books.filter(b => b.status === 'Issued');

    // Update Stats
    document.getElementById('total-books-count').textContent = books.length;
    document.getElementById('issued-books-count').textContent = issuedBooks.length;
    // Overdue is mocked static 1 for now in HTML, or we can calculate if we stored dates

    issuedBooks.forEach(book => {
        // Synthesize a Due Date for demo (e.g., 2 days from now, or overdue)
        // Let's make one overdue logic for demo purposes based on ID
        let dueDate = new Date();
        let isOverdue = false;

        if (book.id === 'B002') { // specific mock for overdue
            dueDate.setDate(dueDate.getDate() - 2); // 2 days ago
            isOverdue = true;
        } else {
            dueDate.setDate(dueDate.getDate() + 7); // 7 days from now
        }

        const dateString = dueDate.toLocaleDateString();
        const statusHTML = isOverdue
            ? `<span class="badge danger">Overdue</span>`
            : `<span class="badge success">Safe</span>`;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>#${book.id}</td>
            <td>${book.title}</td>
            <td>Student</td>
            <td>${dateString}</td>
            <td>${statusHTML}</td>
        `;
        tableBody.appendChild(row);
    });
}

// --- Recommend Book Logic ---
function initRecommend() {
    const form = document.getElementById('recommend-form');
    if (!form) return;

    const textArea = document.getElementById('recommend-text');
    const charCount = document.getElementById('char-count');

    textArea.addEventListener('input', () => {
        charCount.textContent = textArea.value.length;
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Thank you for your recommendation!', 'success');
        form.reset();
        charCount.textContent = '0';
    });
}


function updateThemeIcon(theme) {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    const icon = btn.querySelector('i');
    if (theme === 'dark') {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    }
}

// --- Toast Notification System ---
function showToast(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.style.borderLeftColor = type === 'error' ? 'var(--accent-color)' : 'var(--secondary-color)';

    const iconClass = type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle';

    toast.innerHTML = `
        <i class="fas ${iconClass}"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    // Remove after 3 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(20px)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
