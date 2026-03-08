/**
 * app.js - App entry point, routing, and event delegation
 */
import * as Books from './modules/books.js';
import * as Borrows from './modules/borrows.js';
import * as Dashboard from './modules/dashboard.js';
import { $, $$, renderBookRow, renderBorrowRow, updateStats, toggleModal, showNotification } from './utils/dom.js';
import { exportToJson, debounce } from './utils/helpers.js';

class App {
    constructor() {
        this.currentView = 'dashboard';
        this.init();
    }

    async init() {
        this.bindEvents();
        await this.render();
        console.log('LuminaLibrary Initialized');
    }

    bindEvents() {
        // Navigation
        $$('.nav-item[data-view]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.currentTarget.dataset.view;
                this.switchView(view);
            });
        });

        // Search
        $('#global-search').addEventListener('input', debounce(async (e) => {
            const query = e.target.value;
            const results = await Books.searchBooks(query);
            this.updateInventoryTable(results);
        }, 300));

        // Add Book Modal
        $('#add-book-trigger').addEventListener('click', () => {
            $('#book-form').reset();
            $('#book-modal-title').textContent = 'Add New Book';
            toggleModal('book-modal', true);
        });

        $('#book-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = {
                title: $('#book-title').value,
                author: $('#book-author').value,
                isbn: $('#book-isbn').value,
                category: $('#book-category').value,
            };

            try {
                await Books.addBook(formData);
                toggleModal('book-modal', false);
                await this.render();
            } catch (err) { }
        });

        // Borrow Form
        $('#borrow-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const borrowData = {
                bookId: parseInt($('#borrow-book-id').value),
                borrowerName: $('#borrower-name').value,
                borrowDate: $('#borrow-date').value,
                dueDate: $('#due-date').value
            };

            try {
                await Borrows.borrowBook(borrowData);
                toggleModal('borrow-modal', false);
                await this.render();
            } catch (err) { }
        });

        // Modal Closers
        $$('.close-modal').forEach(btn => {
            btn.addEventListener('click', () => toggleModal('', false));
        });

        // Export
        $('#export-data').addEventListener('click', async () => {
            const books = await Books.getAllBooks();
            const borrows = await Borrows.getAllBorrows();
            exportToJson({ books, borrows }, `library_data_${new Date().toISOString().split('T')[0]}.json`);
            showNotification('Data exported successfully.');
        });
    }

    switchView(viewName) {
        this.currentView = viewName;

        // Update Nav UI
        $$('.nav-item').forEach(btn => btn.classList.remove('active'));
        $(`.nav-item[data-view="${viewName}"]`)?.classList.add('active');

        // Update View Visibility
        $$('.view').forEach(view => view.classList.add('hidden'));
        $(`#${viewName}-view`).classList.remove('hidden');

        this.render();
    }

    async render() {
        const stats = await Dashboard.getStats();
        updateStats(stats);

        if (this.currentView === 'dashboard') {
            await Dashboard.initCharts();
            await this.renderRecentTransactions();
        } else if (this.currentView === 'inventory') {
            const books = await Books.getAllBooks();
            this.updateInventoryTable(books);
        } else if (this.currentView === 'borrows') {
            const borrows = await Borrows.getAllBorrows();
            this.updateBorrowsTable(borrows);
        }
    }

    async updateInventoryTable(books) {
        const tbody = $('#books-table tbody');
        tbody.innerHTML = '';

        books.forEach(book => {
            const row = renderBookRow(
                book,
                (b) => this.openBorrowModal(b),
                (b) => this.handleReturn(b),
                (id) => this.handleDelete(id)
            );
            tbody.appendChild(row);
        });
        lucide.createIcons();
    }

    async updateBorrowsTable(borrows) {
        const tbody = $('#borrows-table tbody');
        tbody.innerHTML = '';

        for (const borrow of borrows) {
            const book = await Books.getBookById(borrow.bookId);
            const row = renderBorrowRow(borrow, book, (b) => this.handleReturnByBorrow(b));
            tbody.appendChild(row);
        }
        lucide.createIcons();
    }

    async renderRecentTransactions() {
        const recent = await Borrows.getRecentTransactions(5);
        const tbody = $('#recent-borrows-table tbody');
        tbody.innerHTML = '';

        for (const t of recent) {
            const book = await Books.getBookById(t.bookId);
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${book?.title || 'Unknown'}</strong></td>
                <td>${t.borrowerName}</td>
                <td>${t.borrowDate}</td>
                <td><span class="status-badge ${t.status}">${t.status}</span></td>
            `;
            tbody.appendChild(tr);
        }
    }

    openBorrowModal(book) {
        $('#borrow-book-id').value = book.id;
        $('#borrow-book-info').innerHTML = `
            <p><strong>${book.title}</strong></p>
            <p>${book.author} | ISBN: ${book.isbn}</p>
        `;

        // Pre-fill dates
        const today = new Date().toISOString().split('T')[0];
        const due = new Date();
        due.setDate(due.getDate() + 14); // 2 weeks default

        $('#borrow-date').value = today;
        $('#due-date').value = due.toISOString().split('T')[0];

        toggleModal('borrow-modal', true);
    }

    async handleReturn(book) {
        // Find active borrow record for this book
        const allBorrows = await Borrows.getAllBorrows();
        const activeBorrow = allBorrows.find(b => b.bookId === book.id && b.status === 'active');
        if (activeBorrow) {
            await Borrows.returnBook(activeBorrow.id);
            await this.render();
        }
    }

    async handleReturnByBorrow(borrow) {
        await Borrows.returnBook(borrow.id);
        await this.render();
    }

    async handleDelete(id) {
        if (confirm('Are you sure you want to remove this book from inventory?')) {
            try {
                await Books.deleteBook(id);
                await this.render();
            } catch (err) { }
        }
    }
}

// Start the app
window.addEventListener('DOMContentLoaded', () => {
    new App();
});
