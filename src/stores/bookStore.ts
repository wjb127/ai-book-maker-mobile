import { create } from 'zustand';
import { Book, Chapter } from '../types/book';
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, getDoc, orderBy, query } from 'firebase/firestore';
import { db } from '../config/firebase';

interface BookStore {
  books: Book[];
  currentBook: Book | null;
  loading: boolean;
  error: string | null;
  
  // Actions
  loadBooks: () => Promise<void>;
  loadBook: (bookId: string) => Promise<void>;
  createBook: (book: Omit<Book, 'id'>) => Promise<string>;
  updateBook: (bookId: string, updates: Partial<Book>) => Promise<void>;
  deleteBook: (bookId: string) => Promise<void>;
  updateChapter: (bookId: string, chapterId: string, updates: Partial<Chapter>) => Promise<void>;
}

export const useBookStore = create<BookStore>((set, get) => ({
  books: [],
  currentBook: null,
  loading: false,
  error: null,

  loadBooks: async () => {
    set({ loading: true, error: null });
    try {
      const booksQuery = query(collection(db, 'books'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(booksQuery);
      const books: Book[] = [];
      querySnapshot.forEach((doc) => {
        books.push({ id: doc.id, ...doc.data() } as Book);
      });
      set({ books, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  loadBook: async (bookId: string) => {
    set({ loading: true, error: null });
    try {
      const bookDoc = await getDoc(doc(db, 'books', bookId));
      if (bookDoc.exists()) {
        const book = { id: bookDoc.id, ...bookDoc.data() } as Book;
        set({ currentBook: book, loading: false });
      } else {
        set({ error: 'Book not found', loading: false });
      }
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  createBook: async (bookData: Omit<Book, 'id'>) => {
    set({ loading: true, error: null });
    try {
      const docRef = await addDoc(collection(db, 'books'), {
        ...bookData,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      await get().loadBooks();
      set({ loading: false });
      return docRef.id;
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  updateBook: async (bookId: string, updates: Partial<Book>) => {
    set({ loading: true, error: null });
    try {
      await updateDoc(doc(db, 'books', bookId), {
        ...updates,
        updatedAt: new Date()
      });
      await get().loadBook(bookId);
      set({ loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  deleteBook: async (bookId: string) => {
    set({ loading: true, error: null });
    try {
      await deleteDoc(doc(db, 'books', bookId));
      await get().loadBooks();
      set({ loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  updateChapter: async (bookId: string, chapterId: string, updates: Partial<Chapter>) => {
    const book = get().currentBook;
    if (!book) return;
    
    const updatedChapters = book.chapters.map(ch =>
      ch.id === chapterId ? { ...ch, ...updates } : ch
    );
    
    await get().updateBook(bookId, { chapters: updatedChapters });
  }
}));