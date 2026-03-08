/**
 * dom.js - DOM utility wrappers and templates
 */

export const $ = (selector) => document.querySelector(selector);
export const $$ = (selector) => document.querySelectorAll(selector);

export const showNotification = (message, type = 'success') => {
    const container = $('#notifications');
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;

    let icon = 'check-circle';
    if (type === 'error') icon = 'alert-circle';
    if (type === 'warning') icon = 'alert-triangle';

    notification.innerHTML = `
        <i data-lucide="${icon}"></i>
        <span>${message}</span>
    `;

    container.appendChild(notification);
    lucide.createIcons();

    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
};

export const renderBookRow = (book, onBorrow, onReturn, onDelete) => {
    const tr = document.createElement('tr');
    const isBorrowed = book.status === 'borrowed';

    tr.innerHTML = `
        <td style="font-weight: 500;">${book.title}</td>
        <td style="color: var(--text-secondary);">${book.author}</td>
        <td><code style="background: var(--background); padding: 2px 4px; border-radius: 4px; font-size: 11px;">${book.isbn}</code></td>
        <td><span class="btn-secondary" style="padding: 2px 8px; border-radius: 4px; font-size: 12px;">${book.category}</span></td>
        <td><span class="status-badge ${book.status}">${book.status}</span></td>
        <td>
            <div style="display: flex; gap: 0.5rem;">
                ${!isBorrowed ?
            `<button class="btn btn-icon borrow-btn" title="Borrow"><i data-lucide="arrow-up-right" style="width: 16px;"></i></button>` :
            `<button class="btn btn-icon return-btn" title="Return"><i data-lucide="arrow-down-left" style="width: 16px;"></i></button>`
        }
                <button class="btn btn-icon delete-btn" title="Delete"><i data-lucide="trash-2" style="width: 16px; color: var(--danger);"></i></button>
            </div>
        </td>
    `;

    tr.querySelector('.borrow-btn')?.addEventListener('click', () => onBorrow(book));
    tr.querySelector('.return-btn')?.addEventListener('click', () => onReturn(book));
    tr.querySelector('.delete-btn')?.addEventListener('click', () => onDelete(book.id));

    return tr;
};

export const renderBorrowRow = (borrow, book, onReturn) => {
    const tr = document.createElement('tr');
    const isOverdue = new Date(borrow.dueDate) < new Date() && borrow.status === 'active';

    tr.innerHTML = `
        <td><strong>${book ? book.title : 'Unknown'}</strong></td>
        <td>${borrow.borrowerName}</td>
        <td>${borrow.borrowDate}</td>
        <td><span style="${isOverdue ? 'color: var(--danger); font-weight: 600;' : ''}">${borrow.dueDate}</span></td>
        <td><span class="status-badge ${isOverdue ? 'overdue' : borrow.status}">${isOverdue ? 'overdue' : borrow.status}</span></td>
        <td>
            ${borrow.status === 'active' ?
            `<button class="btn btn-secondary btn-sm return-borrow-btn">Return Item</button>` :
            `<span style="color: var(--text-muted); font-size: 12px;">Completed</span>`
        }
        </td>
    `;

    tr.querySelector('.return-borrow-btn')?.addEventListener('click', () => onReturn(borrow));

    return tr;
};

export const updateStats = (stats) => {
    const statsContainer = $('#stats-summary');
    if (!statsContainer) return;

    statsContainer.innerHTML = `
        <div class="stat-card total">
            <div class="stat-label">
                <span>Total Collection</span>
                <div class="stat-icon"><i data-lucide="book"></i></div>
            </div>
            <div class="stat-value">${stats.total}</div>
        </div>
        <div class="stat-card available">
            <div class="stat-label">
                <span>Available</span>
                <div class="stat-icon"><i data-lucide="check-circle-2"></i></div>
            </div>
            <div class="stat-value">${stats.available}</div>
        </div>
        <div class="stat-card borrowed">
            <div class="stat-label">
                <span>Currently Out</span>
                <div class="stat-icon"><i data-lucide="send"></i></div>
            </div>
            <div class="stat-value">${stats.borrowed}</div>
        </div>
        <div class="stat-card overdue">
            <div class="stat-label">
                <span>Overdue Alert</span>
                <div class="stat-icon"><i data-lucide="alert-circle"></i></div>
            </div>
            <div class="stat-value">${stats.overdue}</div>
        </div>
    `;
    lucide.createIcons();
};

export const toggleModal = (modalId, show = true) => {
    const overlay = $('#modal-overlay');
    const modal = $(`#${modalId}`);

    if (show) {
        overlay.classList.remove('hidden');
        modal.classList.remove('hidden');
    } else {
        overlay.classList.add('hidden');
        $$('.modal').forEach(m => m.classList.add('hidden'));
    }
};
