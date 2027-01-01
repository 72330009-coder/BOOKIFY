import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { BookContext } from "../context/BookContext";
import "../styles/ExploreBooks.css";

// BOOK CARD
function BookCard({ book, wishlist, toggleWishlist, setSelectedBook }) {
  const isWishlisted = wishlist.includes(book.id);

  return (
    <div className="book-card">

      <img
        src={
          book.isbn
            ? `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg`
            : "https://placehold.co/300x450?text=Book+Cover"
        }
        alt={book.title}
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = "https://placehold.co/300x450?text=Book+Cover";
        }}
      />

      <h3>{book.title}</h3>

      <p>By {book.author}</p>

      <p>⭐ {book.rating} / 5</p>

      <p>{book.category}</p>

      <p>{book.description || "No description available."}</p>

      <p>
        {book.available && book.copies > 0
          ? `${book.copies} copies available`
          : "Currently Borrowed"}
      </p>

      <button onClick={() => toggleWishlist(book.id)}>
        {isWishlisted
          ? "❤️ Remove from Wishlist"
          : "♡ Add to Wishlist"}
      </button>

      <Link
        to="/book-details"
        onClick={() => setSelectedBook(book)}
        style={{
          display: "block",
          textAlign: "center",
          padding: "10px",
          marginTop: "10px",
          backgroundColor: "#d6bd83",
          color: "#292b2b",
          borderRadius: "5px",
          textDecoration: "none",
          fontSize: "12px",
          fontWeight: "600"
        }}
      >
        View Details
      </Link>

    </div>
  );
}


// MAIN COMPONENT
function ExploreBooks() {

  const {
    setSelectedBook,
    wishlist,
    addBookToWishlist,
    removeBookFromWishlist
  } = useContext(BookContext);

  const [books, setBooks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedRating, setSelectedRating] = useState("All");
  const [availability, setAvailability] = useState("All");
  const [sortOption, setSortOption] = useState("popular");
  const [surpriseBook, setSurpriseBook] = useState(null);


  // PAGE TITLE
  useEffect(() => {
    document.title = "Explore Books | BOOKIFY";
  }, []);


  // GET BOOKS FROM BACKEND
  useEffect(() => {

    const fetchBooks = async () => {

      try {
        setLoading(true);
        setError("");

        const response = await fetch("https://bookify-production-84f2fda4.up.railway.app/books");

        if (!response.ok) {
          throw new Error("Unable to load books from the server.");
        }

        const data = await response.json();

        const booksData = Array.isArray(data)
          ? data
          : Array.isArray(data.books)
          ? data.books
          : Array.isArray(data.data)
          ? data.data
          : [];

        const formattedBooks = booksData.map((book) => ({
          ...book,
          id: Number(book.id),
          rating: Number(book.rating) || 0,
          year: Number(book.year) || 0,
          popularity: Number(book.popularity) || 0,
          copies: Number(book.copies) || 0,
          available:
            Number(book.available) === 1 ||
            book.available === true,
          title: book.title || "",
          author: book.author || "",
          category: book.category || "",
          description: book.description || "",
          isbn: book.isbn || ""
        }));

        setBooks(formattedBooks);

      } catch (err) {

        console.error("Error loading books:", err);

        setError(
          "Could not load books. Please make sure the backend server is running."
        );

      } finally {
        setLoading(false);
      }
    };

    fetchBooks();

  }, []);


  // ADD OR REMOVE BOOK FROM DATABASE WISHLIST
  async function toggleWishlist(bookId) {

    try {

      if (wishlist.includes(bookId)) {

        await removeBookFromWishlist(bookId);

        alert("Book removed from your wishlist!");

      } else {

        await addBookToWishlist(bookId);

        alert("Book added to your wishlist!");

      }

    } catch (err) {

      console.error("Wishlist error:", err);

      alert(err.message);

    }
  }


  // SEARCH AND FILTER
  let filteredBooks = books.filter((book) => {

    const search = searchTerm.toLowerCase();

    const matchesSearch =
      book.title.toLowerCase().includes(search) ||
      book.author.toLowerCase().includes(search) ||
      book.category.toLowerCase().includes(search) ||
      book.description.toLowerCase().includes(search);

    const matchesCategory =
      selectedCategory === "All" ||
      book.category === selectedCategory;

    const matchesRating =
      selectedRating === "All" ||
      book.rating >= Number(selectedRating);

    const matchesAvailability =
      availability === "All" ||
      (availability === "Available" && book.available) ||
      (availability === "Borrowed" && !book.available);

    return (
      matchesSearch &&
      matchesCategory &&
      matchesRating &&
      matchesAvailability
    );

  });


  // SORT BOOKS
  if (sortOption === "popular") {
    filteredBooks.sort((a, b) => b.popularity - a.popularity);
  } else if (sortOption === "newest") {
    filteredBooks.sort((a, b) => b.year - a.year);
  } else if (sortOption === "oldest") {
    filteredBooks.sort((a, b) => a.year - b.year);
  } else if (sortOption === "rating") {
    filteredBooks.sort((a, b) => b.rating - a.rating);
  }


  // SURPRISE ME
  function handleSurpriseMe() {

    if (books.length === 0) {
      return;
    }

    const randomIndex = Math.floor(Math.random() * books.length);

    const randomBook = books[randomIndex];

    setSurpriseBook(randomBook);

    setSelectedBook(randomBook);
  }


  return (

    <div className="explore-books-page">

      {/* HEADER */}
      <div className="explore-header">

        <h1>Explore Books</h1>

        <p>
          Discover your next favorite book.
          Explore stories, ideas, and new adventures.
        </p>

      </div>


      {/* SEARCH */}
      <input
        type="text"
        placeholder="Search by title, author, or category..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />


      {/* FILTERS */}
      <div className="explore-filters">

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="All">All Categories</option>
          <option value="Mystery">Mystery</option>
          <option value="Classic">Classic</option>
          <option value="Romance">Romance</option>
          <option value="Fantasy">Fantasy</option>
          <option value="Science">Science</option>
          <option value="Fiction">Fiction</option>
          <option value="Self-Help">Self-Help</option>
          <option value="Historical">Historical</option>
          <option value="Science Fiction">Science Fiction</option>
          <option value="Biography">Biography</option>
          <option value="Horror">Horror</option>
          <option value="History">History</option>
        </select>


        <select
          value={selectedRating}
          onChange={(e) => setSelectedRating(e.target.value)}
        >
          <option value="All">All Ratings</option>
          <option value="4">4 Stars & Above</option>
          <option value="4.5">4.5 Stars & Above</option>
          <option value="4.7">4.7 Stars & Above</option>
        </select>


        <select
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
        >
          <option value="All">All Books</option>
          <option value="Available">Available</option>
          <option value="Borrowed">Currently Borrowed</option>
        </select>


        <select
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value)}
        >
          <option value="popular">Most Popular</option>
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="rating">Highest Rated</option>
        </select>

      </div>


      {/* SURPRISE ME */}
      <button onClick={handleSurpriseMe}>
        🎲 Surprise Me!
      </button>


      {surpriseBook && (

        <div className="surprise-result">

          <h2>Your Surprise Book!</h2>

          <h3>{surpriseBook.title}</h3>

          <p>By {surpriseBook.author}</p>

          <Link
            to="/book-details"
            onClick={() => setSelectedBook(surpriseBook)}
          >
            Discover This Book →
          </Link>

        </div>

      )}


      {/* COLLECTION */}
      <h2>Discover Our Collection</h2>


      {loading && <p>Loading books...</p>}

      {error && (
        <p style={{ color: "red" }}>
          {error}
        </p>
      )}


      {!loading && !error && (

        <>

          <p>
            Showing {filteredBooks.length} of {books.length} books
          </p>


          {/* BOOK GRID */}
          <div className="books-grid">

            {filteredBooks.length > 0 ? (

              filteredBooks.map((book) => (

                <BookCard
                  key={book.id}
                  book={book}
                  wishlist={wishlist}
                  toggleWishlist={toggleWishlist}
                  setSelectedBook={setSelectedBook}
                />

              ))

            ) : (

              <p>
                No books found. Try another search or filter.
              </p>

            )}

          </div>

        </>

      )}

    </div>

  );

}

export default ExploreBooks;