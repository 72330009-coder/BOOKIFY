import React, { useEffect, useState } from "react";
import "../styles/MyLibrary.css";

function MyLibrary() {
  const [borrowedBookList, setBorrowedBookList] = useState([]);
  const [wishlistBookList, setWishlistBookList] = useState([]);

  // READING GOAL
  const [goalBooks, setGoalBooks] = useState(10);
  const [goalInput, setGoalInput] = useState(10);
  const [completedBooks, setCompletedBooks] = useState(0);
  const [savingGoal, setSavingGoal] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // PAGE TITLE
  useEffect(() => {
    document.title = "My Library | BOOKIFY";
  }, []);

  // LOAD PERSONAL LIBRARY
  useEffect(() => {
    const fetchLibrary = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please login to view your library.");
        setLoading(false);
        return;
      }

      try {
        const headers = {
          Authorization: `Bearer ${token}`
        };

        // GET ALL BOOKS
        const booksResponse = await fetch(
          "https://bookify-production-84f2fda4.up.railway.app/books"
        );

        if (!booksResponse.ok) {
          throw new Error("Unable to load books.");
        }

        const booksData = await booksResponse.json();

        const allBooks = Array.isArray(booksData)
          ? booksData
          : booksData.books || booksData.data || [];

        // GET BORROWED BOOKS
        const borrowingResponse = await fetch(
          "https://bookify-production-84f2fda4.up.railway.app/borrowings",
          { headers }
        );

        if (!borrowingResponse.ok) {
          throw new Error("Unable to load borrowed books.");
        }

        const borrowingData = await borrowingResponse.json();

        const borrowings = Array.isArray(borrowingData)
          ? borrowingData
          : borrowingData.borrowings || borrowingData.data || [];

        const borrowedIds = borrowings
          .filter((item) => item.status === "borrowed")
          .map((item) => Number(item.book_id));

        const borrowedBooks = allBooks.filter((book) =>
          borrowedIds.includes(Number(book.id))
        );

        setBorrowedBookList(borrowedBooks);

        // GET WISHLIST
        const wishlistResponse = await fetch(
          "https://bookify-production-84f2fda4.up.railway.app/wishlist",
          { headers }
        );

        if (!wishlistResponse.ok) {
          throw new Error("Unable to load your wishlist.");
        }

        const wishlistData = await wishlistResponse.json();

        const wishlistItems = Array.isArray(wishlistData)
          ? wishlistData
          : wishlistData.wishlist || wishlistData.data || [];

        const wishlistIds = wishlistItems.map((item) =>
          Number(item.book_id ?? item.id)
        );

        const wishlistBooks = allBooks.filter((book) =>
          wishlistIds.includes(Number(book.id))
        );

        setWishlistBookList(wishlistBooks);

        // GET READING GOAL
        const goalResponse = await fetch(
          "https://bookify-production-84f2fda4.up.railway.app/reading-goal",
          { headers }
        );

        if (!goalResponse.ok) {
          throw new Error("Unable to load your reading goal.");
        }

        const goalData = await goalResponse.json();

        const savedGoal = Number(goalData.goal_books) || 10;
        const completed = Number(goalData.completed_books) || 0;

        setGoalBooks(savedGoal);
        setGoalInput(savedGoal);
        setCompletedBooks(completed);

      } catch (err) {
        console.error("My Library error:", err);
        setError(err.message || "Could not load your library.");
      } finally {
        setLoading(false);
      }
    };

    fetchLibrary();
  }, []);

  // SAVE READING GOAL
  const handleSaveGoal = async () => {
    const token = localStorage.getItem("token");
    const newGoal = Number(goalInput);

    if (!Number.isInteger(newGoal) || newGoal < 1 || newGoal > 365) {
      alert("Please enter a goal between 1 and 365 books.");
      return;
    }

    try {
      setSavingGoal(true);

      const response = await fetch(
        "https://bookify-production-84f2fda4.up.railway.app/reading-goal",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            goal_books: newGoal
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not save reading goal.");
      }

      setGoalBooks(newGoal);

      alert("Reading goal saved successfully!");

    } catch (err) {
      console.error("Reading goal error:", err);
      alert(err.message);
    } finally {
      setSavingGoal(false);
    }
  };

  const goalPercentage = goalBooks > 0
    ? Math.min(Math.round((completedBooks / goalBooks) * 100), 100)
    : 0;

  const remainingBooks = Math.max(goalBooks - completedBooks, 0);

  return (
    <div className="my-library-page">

      {/* TOP IMAGE */}
      <header className="library-hero">
        <div className="library-hero-overlay">
          <p>YOUR PERSONAL COLLECTION</p>
          <h1>My Library</h1>
          <span>Your books, all in one place.</span>
        </div>
      </header>

      {loading && <p>Loading your library...</p>}

      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && (
        <>

          {/* BORROWED BOOKS */}
          <section className="library-section">

            <div className="library-section-heading">
              <h2>My Borrowed Books</h2>
              <span>{borrowedBookList.length} Books</span>
            </div>

            {borrowedBookList.length === 0 ? (
              <p className="library-empty">
                You haven't borrowed any books yet.
              </p>
            ) : (
              <div className="library-books-grid">

                {borrowedBookList.map((book) => (
                  <div className="library-book-card" key={book.id}>

                    <div className="book-icon">📖</div>

                    <div className="library-book-info">
                      <h3>{book.title}</h3>
                      <p>{book.author}</p>
                    </div>

                  </div>
                ))}

              </div>
            )}

          </section>

          {/* WISHLIST */}
          <section className="library-section">

            <div className="library-section-heading">
              <h2>My Wishlist</h2>
              <span>{wishlistBookList.length} Books</span>
            </div>

            {wishlistBookList.length === 0 ? (
              <p className="library-empty">
                You haven't added any books to your wishlist yet.
              </p>
            ) : (
              <div className="library-books-grid">

                {wishlistBookList.map((book) => (
                  <div className="library-book-card" key={book.id}>

                    <div className="book-icon">♡</div>

                    <div className="library-book-info">
                      <h3>{book.title}</h3>
                      <p>{book.author}</p>
                    </div>

                  </div>
                ))}

              </div>
            )}

          </section>

          {/* READING GOAL */}
          <section
            className="library-section"
            style={{
              padding: "40px",
              background: "#f8f6f2",
              borderRadius: "12px",
              marginBottom: "60px"
            }}
          >

            <div className="library-section-heading">
              <h2>📚 My Reading Goal</h2>
              <span>{completedBooks} / {goalBooks} Books</span>
            </div>

            <p>
              Set a personal reading goal and track your achievements!
            </p>

            <div style={{ margin: "25px 0" }}>

              <h3>{goalPercentage}% Completed</h3>

              <div
                style={{
                  width: "100%",
                  height: "14px",
                  background: "#ddd",
                  borderRadius: "20px",
                  overflow: "hidden"
                }}
              >
                <div
                  style={{
                    width: `${goalPercentage}%`,
                    height: "100%",
                    background: "#d4af37",
                    borderRadius: "20px",
                    transition: "width 0.4s ease"
                  }}
                />
              </div>

              <p style={{ marginTop: "12px" }}>
                {completedBooks} of {goalBooks} books completed.
              </p>

              <p>
                {remainingBooks === 0
                  ? "Congratulations! You've reached your reading goal! 🎉"
                  : `${remainingBooks} books remaining to reach your goal!`}
              </p>

            </div>

            <div style={{ marginTop: "25px" }}>

              <label
                htmlFor="readingGoal"
                style={{
                  display: "block",
                  marginBottom: "10px",
                  fontWeight: "bold"
                }}
              >
                Set your reading goal:
              </label>

              <input
                id="readingGoal"
                type="number"
                min="1"
                max="365"
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                style={{
                  padding: "12px",
                  width: "150px",
                  border: "1px solid #ccc",
                  borderRadius: "6px",
                  marginRight: "12px"
                }}
              />

              <button
                onClick={handleSaveGoal}
                disabled={savingGoal}
                style={{
                  padding: "12px 24px",
                  background: "#d4af37",
                  color: "#fff",
                  border: "none",
                  borderRadius: "25px",
                  cursor: "pointer"
                }}
              >
                {savingGoal ? "Saving..." : "Save Reading Goal"}
              </button>

            </div>

          </section>

        </>
      )}

    </div>
  );
}

export default MyLibrary;