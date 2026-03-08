// db.js - Dexie database configuration and schema
const db = new Dexie('LibraryDB');

db.version(1).stores({
    books: '++id, title, author, isbn, category, status', // status: 'available' | 'borrowed'
    borrows: '++id, bookId, borrowerName, borrowDate, dueDate, status' // status: 'active' | 'returned'
});

export default db;
