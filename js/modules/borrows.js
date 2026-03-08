/**
 * borrows.js - Borrowing state machine and transaction logic
 */
import db from '../db.js';
import { showNotification } from '../utils/dom.js';

export const getAllBorrows = async () => {
    return await db.borrows.toArray();
};

export const borrowBook = async (borrowData) => {
    return await db.transaction('rw', db.books, db.borrows, async () => {
        const book = await db.books.get(borrowData.bookId);

        if (!book || book.status !== 'available') {
            throw new Error('This book is currently unavailable for borrowing.');
        }

        // Create borrow record
        await db.borrows.add({
            ...borrowData,
            status: 'active'
        });

        // Update book status
        await db.books.update(borrowData.bookId, { status: 'borrowed' });

        showNotification(`Successfully borrowed "${book.title}"`);
    }).catch(error => {
        showNotification(error.message, 'error');
        throw error;
    });
};

export const returnBook = async (borrowId) => {
    return await db.transaction('rw', db.books, db.borrows, async () => {
        const borrowRec = await db.borrows.get(borrowId);

        if (!borrowRec || borrowRec.status !== 'active') {
            throw new Error('Invalid borrow record.');
        }

        // Update borrow record
        await db.borrows.update(borrowId, { status: 'returned' });

        // Update book status
        await db.books.update(borrowRec.bookId, { status: 'available' });

        const book = await db.books.get(borrowRec.bookId);
        showNotification(`Successfully returned "${book.title}"`);
    }).catch(error => {
        showNotification(error.message, 'error');
        throw error;
    });
};

export const getOverdueBorrows = async () => {
    const today = new Date().toISOString().split('T')[0];
    return await db.borrows.filter(b => b.status === 'active' && b.dueDate < today).toArray();
};

export const getRecentTransactions = async (limit = 5) => {
    return await db.borrows.orderBy('id').reverse().limit(limit).toArray();
};
