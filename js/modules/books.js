/**
 * books.js - CRUD logic for Books entity
 */
import db from '../db.js';
import { showNotification } from '../utils/dom.js';

export const getAllBooks = async () => {
    return await db.books.toArray();
};

export const getBookById = async (id) => {
    return await db.books.get(id);
};

export const addBook = async (bookData) => {
    try {
        // Check if ISBN already exists
        const existing = await db.books.where('isbn').equals(bookData.isbn).first();
        if (existing) {
            throw new Error('A book with this ISBN already exists in the inventory.');
        }

        const id = await db.books.add({
            ...bookData,
            status: 'available'
        });
        showNotification('Book added successfully.');
        return id;
    } catch (error) {
        showNotification(error.message, 'error');
        throw error;
    }
};

export const updateBook = async (id, bookData) => {
    try {
        await db.books.update(id, bookData);
        showNotification('Book updated successfully.');
    } catch (error) {
        showNotification('Failed to update book.', 'error');
        throw error;
    }
};

export const deleteBook = async (id) => {
    try {
        const book = await db.books.get(id);
        if (book.status === 'borrowed') {
            throw new Error('Cannot delete a borrowed book. Please return it first.');
        }
        await db.books.delete(id);
        showNotification('Book removed from inventory.');
    } catch (error) {
        showNotification(error.message, 'error');
        throw error;
    }
};

export const searchBooks = async (query) => {
    if (!query) return await getAllBooks();

    return await db.books.filter(book => {
        const q = query.toLowerCase();
        return book.title.toLowerCase().includes(q) ||
            book.author.toLowerCase().includes(q) ||
            book.isbn.includes(q) ||
            book.category.toLowerCase().includes(q);
    }).toArray();
};
