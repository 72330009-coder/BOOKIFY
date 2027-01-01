import React, { createContext, useState, useEffect } from "react";

export const BookContext = createContext();

export function BookProvider({ children }) {

  // SELECTED BOOK
  const [selectedBook, setSelectedBook] = useState(null);

  // WISHLIST
  const [wishlist, setWishlist] = useState([]);

  // BORROWED BOOKS
  const [borrowedBooks, setBorrowedBooks] = useState([]);

  // REVIEWS FOR EACH BOOK
  const [reviewsByBook, setReviewsByBook] = useState({});

  // READING PROGRESS
  const [readingProgress, setReadingProgress] = useState({});

  // READING GOAL
  const [readingGoal, setReadingGoal] = useState(5);


  // GET WISHLIST FROM BACKEND
  const refreshWishlist = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setWishlist([]);
      return;
    }

    try {
      const response = await fetch("https://bookify-production-84f2fda4.up.railway.app/wishlist", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error("Unable to retrieve wishlist.");
      }

      const data = await response.json();

      setWishlist(data.map((book) => Number(book.id)));

    } catch (error) {
      console.error("Wishlist loading error:", error);
    }
  };


  // LOAD WISHLIST WHEN APPLICATION STARTS
  useEffect(() => {
    refreshWishlist();

    window.addEventListener("authChanged", refreshWishlist);

    return () => {
      window.removeEventListener("authChanged", refreshWishlist);
    };
  }, []);


  // ADD BOOK TO DATABASE WISHLIST
  const addBookToWishlist = async (bookId) => {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Please login to use your wishlist.");
    }

    const response = await fetch("https://bookify-production-84f2fda4.up.railway.app/wishlist", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        book_id: bookId
      })
    });

    const data = await response.json();

    if (!response.ok && response.status !== 409) {
      throw new Error(data.message || "Could not add book.");
    }

    await refreshWishlist();
  };


  // REMOVE BOOK FROM DATABASE WISHLIST
  const removeBookFromWishlist = async (bookId) => {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Please login to use your wishlist.");
    }

    const response = await fetch(
      `https://bookify-production-84f2fda4.up.railway.app/wishlist/${bookId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not remove book.");
    }

    await refreshWishlist();
  };


  const value = {
    selectedBook,
    setSelectedBook,

    wishlist,
    setWishlist,

    borrowedBooks,
    setBorrowedBooks,

    reviewsByBook,
    setReviewsByBook,

    readingProgress,
    setReadingProgress,

    readingGoal,
    setReadingGoal,

    refreshWishlist,
    addBookToWishlist,
    removeBookFromWishlist
  };


  return (
    <BookContext.Provider value={value}>
      {children}
    </BookContext.Provider>
  );

}

export default BookContext;