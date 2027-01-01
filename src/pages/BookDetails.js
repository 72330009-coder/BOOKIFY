import React, {
  useState,
  useEffect,
  useContext,
  useCallback
} from "react";

import { Link } from "react-router-dom";
import { BookContext } from "../context/BookContext";
import "../styles/BookDetails.css";

function BookDetails() {

  const {
    selectedBook,
    wishlist,
    addBookToWishlist,
    removeBookFromWishlist,
    setBorrowedBooks,
    reviewsByBook,
    setReviewsByBook
  } = useContext(BookContext);

  // BORROWING STATES
  const [isBorrowed, setIsBorrowed] = useState(false);
  const [borrowingId, setBorrowingId] = useState(null);
  const [loading, setLoading] = useState(false);

  // READING PROGRESS STATES
  const [readingProgress, setReadingProgress] = useState(0);
  const [progressLoading, setProgressLoading] = useState(false);

  // REVIEW STATES
  const [newReview, setNewReview] = useState("");
  const [newRating, setNewRating] = useState(5);
  const [reviewLoading, setReviewLoading] = useState(false);

  // EDIT REVIEW STATES
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editedComment, setEditedComment] = useState("");
  const [editedRating, setEditedRating] = useState(5);
  const [editLoading, setEditLoading] = useState(false);

  // DELETE REVIEW STATE
  const [deletingReviewId, setDeletingReviewId] = useState(null);

  // GET CURRENT USER ID
  function getCurrentUserId() {

    const token = localStorage.getItem("token");

    if (!token) return null;

    try {

      const payload = JSON.parse(
        atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
      );

      return Number(payload.id);

    } catch (error) {

      console.error("Could not read user information:", error);
      return null;

    }
  }

  const currentUserId = getCurrentUserId();

  // GET REVIEWS
  const reviews = selectedBook
    ? reviewsByBook[selectedBook.id] || []
    : [];

  // LOAD BORROWINGS
  const loadBorrowings = useCallback(async () => {

    const token = localStorage.getItem("token");

    if (!token) {
      setBorrowedBooks([]);
      setIsBorrowed(false);
      setBorrowingId(null);
      return;
    }

    try {

      const response = await fetch(
        "https://bookify-production-84f2fda4.up.railway.app/borrowings",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load borrowings.");
      }

      const activeBorrowings = data.filter(
        (borrowing) => borrowing.status === "borrowed"
      );

      setBorrowedBooks(
        activeBorrowings.map((borrowing) =>
          Number(borrowing.book_id)
        )
      );

      if (selectedBook) {

        const currentBorrowing = activeBorrowings.find(
          (borrowing) =>
            Number(borrowing.book_id) === Number(selectedBook.id)
        );

        setIsBorrowed(Boolean(currentBorrowing));

        setBorrowingId(
          currentBorrowing ? currentBorrowing.id : null
        );

      }

    } catch (error) {

      console.error("Borrowings error:", error);
      alert(error.message);

    }

  }, [selectedBook, setBorrowedBooks]);


  // LOAD REVIEWS
  const loadReviews = useCallback(async () => {

    if (!selectedBook) return;

    try {

      const response = await fetch(
        `https://bookify-production-84f2fda4.up.railway.app/reviews/${selectedBook.id}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load reviews.");
      }

      setReviewsByBook((previousReviews) => ({
        ...previousReviews,
        [selectedBook.id]: data
      }));

    } catch (error) {

      console.error("Reviews loading error:", error);
      alert(error.message);

    }

  }, [selectedBook, setReviewsByBook]);


  // LOAD READING PROGRESS
  const loadReadingProgress = useCallback(async () => {

    const token = localStorage.getItem("token");

    if (!token || !selectedBook) {
      setReadingProgress(0);
      return;
    }

    try {

      const response = await fetch(
        "https://bookify-production-84f2fda4.up.railway.app/reading-progress",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not load reading progress."
        );
      }

      const currentProgress = data.find(
        (item) =>
          Number(item.book_id) === Number(selectedBook.id)
      );

      setReadingProgress(
        currentProgress
          ? Number(currentProgress.progress)
          : 0
      );

    } catch (error) {

      console.error("Reading progress error:", error);
      alert(error.message);

    }

  }, [selectedBook]);


  // SAVE READING PROGRESS
  async function handleSaveProgress() {

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login to save your reading progress.");
      return;
    }

    try {

      setProgressLoading(true);

      const response = await fetch(
        "https://bookify-production-84f2fda4.up.railway.app/reading-progress",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            book_id: selectedBook.id,
            progress: Number(readingProgress)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not save reading progress."
        );
      }

      alert("Your reading progress was saved successfully!");

      await loadReadingProgress();

    } catch (error) {

      alert(error.message);

    } finally {

      setProgressLoading(false);

    }

  }


  // PAGE TITLE AND LOAD DATA
  useEffect(() => {

    if (selectedBook) {

      document.title = `${selectedBook.title} | BOOKIFY`;

      setNewReview("");
      setNewRating(5);
      setEditingReviewId(null);

      setReadingProgress(0);

      loadBorrowings();
      loadReviews();
      loadReadingProgress();

    }

  }, [
    selectedBook,
    loadBorrowings,
    loadReviews,
    loadReadingProgress
  ]);


  // BORROW BOOK
  async function handleBorrow() {

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login before borrowing a book.");
      return;
    }

    if (!selectedBook || isBorrowed) return;

    if (
      Number(selectedBook.copies) <= 0 ||
      !selectedBook.available
    ) {
      alert("This book is currently unavailable.");
      return;
    }

    try {

      setLoading(true);

      const response = await fetch(
        "https://bookify-production-84f2fda4.up.railway.app/borrowings",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            book_id: selectedBook.id
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not borrow this book.");
      }

      alert("Congratulations! You borrowed this book!");

      await loadBorrowings();

    } catch (error) {

      alert(error.message);

    } finally {

      setLoading(false);

    }

  }


  // RETURN BOOK
  async function handleReturn() {

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first.");
      return;
    }

    if (!borrowingId) {
      alert("Borrowing record not found.");
      return;
    }

    try {

      setLoading(true);

      const response = await fetch(
        `https://bookify-production-84f2fda4.up.railway.app/borrowings/return/${borrowingId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not return this book.");
      }

      alert("Book returned successfully!");

      await loadBorrowings();

    } catch (error) {

      alert(error.message);

    } finally {

      setLoading(false);

    }

  }


  // WISHLIST
  async function handleWishlist() {

    try {

      if (wishlist.includes(Number(selectedBook.id))) {

        await removeBookFromWishlist(selectedBook.id);
        alert("Book removed from your wishlist!");

      } else {

        await addBookToWishlist(selectedBook.id);
        alert("Book added to your wishlist!");

      }

    } catch (error) {

      alert(error.message);

    }

  }


  // ADD REVIEW
  async function handleAddReview(e) {

    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login before submitting a review.");
      return;
    }

    if (newReview.trim() === "") {
      alert("Please write your review first.");
      return;
    }

    try {

      setReviewLoading(true);

      const response = await fetch(
        "https://bookify-production-84f2fda4.up.railway.app/reviews",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            book_id: selectedBook.id,
            rating: Number(newRating),
            comment: newReview.trim()
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not submit your review.");
      }

      alert("Your review was submitted successfully!");

      setNewReview("");
      setNewRating(5);

      await loadReviews();

    } catch (error) {

      alert(error.message);

    } finally {

      setReviewLoading(false);

    }

  }


  // START EDITING REVIEW
  function handleStartEdit(review) {

    setEditingReviewId(review.id);
    setEditedComment(review.comment || "");
    setEditedRating(Number(review.rating));

  }


  // CANCEL EDITING
  function handleCancelEdit() {

    setEditingReviewId(null);
    setEditedComment("");
    setEditedRating(5);

  }


  // UPDATE REVIEW
  async function handleUpdateReview(e) {

    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first.");
      return;
    }

    if (editedComment.trim() === "") {
      alert("Please write your review.");
      return;
    }

    try {

      setEditLoading(true);

      const response = await fetch(
        `https://bookify-production-84f2fda4.up.railway.app/reviews/${editingReviewId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            rating: Number(editedRating),
            comment: editedComment.trim()
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update your review.");
      }

      alert("Your review was updated successfully!");

      handleCancelEdit();

      await loadReviews();

    } catch (error) {

      alert(error.message);

    } finally {

      setEditLoading(false);

    }

  }


  // DELETE REVIEW
  async function handleDeleteReview(reviewId) {

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first.");
      return;
    }

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmDelete) return;

    try {

      setDeletingReviewId(reviewId);

      const response = await fetch(
        `https://bookify-production-84f2fda4.up.railway.app/reviews/${reviewId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete your review.");
      }

      alert("Your review was deleted successfully!");

      await loadReviews();

    } catch (error) {

      alert(error.message);

    } finally {

      setDeletingReviewId(null);

    }

  }


  // CHECK SELECTED BOOK
  if (!selectedBook) {

    return (

      <div className="book-details-page">

        <h1>No Book Selected</h1>

        <p>
          Please choose a book from our collection first.
        </p>

        <Link to="/explore" className="details-button">
          Explore Books
        </Link>

      </div>

    );

  }


  const isWishlisted = wishlist.includes(
    Number(selectedBook.id)
  );

  const remainingCopies = Math.max(
    0,
    Number(selectedBook.copies) - (isBorrowed ? 1 : 0)
  );


  return (

    <div className="book-details-page">

      <h1>Book Details</h1>

      {/* BOOK INFORMATION */}

      <div className="book-details-container">

        <div className="book-details-cover">

          <img
            src={`https://covers.openlibrary.org/b/isbn/${selectedBook.isbn}-L.jpg`}
            alt={selectedBook.title}
            onError={(e) => {
              e.target.src =
                "https://placehold.co/300x450?text=Book+Cover";
            }}
          />

        </div>


        <div className="book-details-info">

          <span>{selectedBook.category}</span>

          <h2>{selectedBook.title}</h2>

          <h3>By {selectedBook.author}</h3>

          <p className="book-rating">
            ⭐ {selectedBook.rating} / 5
          </p>

          <p className="book-description">
            {selectedBook.description}
          </p>

          <p>
            <strong>Publication Year:</strong>{" "}
            {selectedBook.year}
          </p>

          <p>
            <strong>Availability:</strong>{" "}
            {remainingCopies > 0
              ? `${remainingCopies} copies available`
              : "Currently Unavailable"}
          </p>


          <button
            className="borrow-button"
            onClick={handleBorrow}
            disabled={
              loading ||
              isBorrowed ||
              remainingCopies === 0
            }
          >

            {loading
              ? "Please wait..."
              : isBorrowed
              ? "✓ Book Borrowed"
              : remainingCopies === 0
              ? "Currently Unavailable"
              : "📖 Borrow This Book"}

          </button>


          {isBorrowed && (

            <button
              className="borrow-button"
              onClick={handleReturn}
              disabled={loading}
            >

              {loading
                ? "Please wait..."
                : "↩ Return Book"}

            </button>

          )}


          <button
            className="wishlist-button"
            onClick={handleWishlist}
          >

            {isWishlisted
              ? "❤️ Remove from Wishlist"
              : "🤍 Add to Wishlist"}

          </button>


          {isBorrowed && (

            <p className="success-message">
              Congratulations! You borrowed this book.
            </p>

          )}

        </div>

      </div>


      {/* READING PROGRESS SECTION */}

      <section className="reading-progress-section">

        <h2>📖 My Reading Progress</h2>

        <p>
          Keep track of how much of this book you have finished.
        </p>

        <h3>{readingProgress}% Completed</h3>

        <div
          style={{
            width: "100%",
            height: "18px",
            backgroundColor: "#e5e5e5",
            borderRadius: "20px",
            overflow: "hidden",
            marginBottom: "20px"
          }}
        >

          <div
            style={{
              width: `${readingProgress}%`,
              height: "100%",
              backgroundColor: "#d4af37",
              borderRadius: "20px",
              transition: "width 0.3s ease"
            }}
          />

        </div>

        <label htmlFor="readingProgress">
          Update your reading progress:
        </label>

        <input
          id="readingProgress"
          type="range"
          min="0"
          max="100"
          step="5"
          value={readingProgress}
          onChange={(e) =>
            setReadingProgress(Number(e.target.value))
          }
          style={{
            width: "100%",
            cursor: "pointer",
            margin: "15px 0"
          }}
        />

        <p>
          {readingProgress === 100
            ? "🎉 Congratulations! You finished this book!"
            : `${readingProgress}% of the book completed.`}
        </p>

        <button
          className="borrow-button"
          onClick={handleSaveProgress}
          disabled={progressLoading}
        >

          {progressLoading
            ? "Saving..."
            : "Save Reading Progress"}

        </button>

      </section>


      {/* REVIEWS SECTION */}

      <section className="reviews-section">

        <h2>Readers' Reviews</h2>

        <p className="reviews-subtitle">
          See what other readers think about {selectedBook.title}.
        </p>


        <div className="reviews-list">

          {reviews.length > 0 ? (

            reviews.map((review) => (

              <div
                className="review-card"
                key={review.id}
              >

                <h3>{review.name}</h3>

                {editingReviewId === review.id ? (

                  <form onSubmit={handleUpdateReview}>

                    <label>Edit Rating</label>

                    <select
                      value={editedRating}
                      onChange={(e) =>
                        setEditedRating(Number(e.target.value))
                      }
                    >

                      <option value={5}>⭐⭐⭐⭐⭐ - Excellent</option>
                      <option value={4}>⭐⭐⭐⭐ - Very Good</option>
                      <option value={3}>⭐⭐⭐ - Good</option>
                      <option value={2}>⭐⭐ - Fair</option>
                      <option value={1}>⭐ - Poor</option>

                    </select>

                    <label>Edit Your Review</label>

                    <textarea
                      value={editedComment}
                      onChange={(e) =>
                        setEditedComment(e.target.value)
                      }
                      required
                    />

                    <button
                      type="submit"
                      disabled={editLoading}
                    >
                      {editLoading
                        ? "Saving..."
                        : "Save Changes"}
                    </button>

                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      disabled={editLoading}
                    >
                      Cancel
                    </button>

                  </form>

                ) : (

                  <>

                    <p className="review-stars">
                      {"⭐".repeat(Number(review.rating))}
                    </p>

                    <p>{review.comment}</p>

                    {currentUserId !== null &&
                      Number(review.user_id) === currentUserId && (

                        <div className="review-actions">

                          <button
                            type="button"
                            onClick={() => handleStartEdit(review)}
                          >
                            ✏️ Edit Review
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteReview(review.id)}
                            disabled={deletingReviewId === review.id}
                          >
                            {deletingReviewId === review.id
                              ? "Deleting..."
                              : "🗑️ Delete Review"}
                          </button>

                        </div>

                      )}

                  </>

                )}

              </div>

            ))

          ) : (

            <p className="no-reviews">
              No reviews yet. Be the first to review this book!
            </p>

          )}

        </div>


        {/* ADD REVIEW */}

        <div className="add-review">

          <h2>Share Your Experience</h2>

          <form onSubmit={handleAddReview}>

            <label>Your Rating</label>

            <select
              value={newRating}
              onChange={(e) =>
                setNewRating(Number(e.target.value))
              }
            >

              <option value={5}>⭐⭐⭐⭐⭐ - Excellent</option>
              <option value={4}>⭐⭐⭐⭐ - Very Good</option>
              <option value={3}>⭐⭐⭐ - Good</option>
              <option value={2}>⭐⭐ - Fair</option>
              <option value={1}>⭐ - Poor</option>

            </select>


            <label>Write Your Review</label>

            <textarea
              placeholder="Share your thoughts about this book..."
              value={newReview}
              onChange={(e) =>
                setNewReview(e.target.value)
              }
              required
            />


            <button
              type="submit"
              disabled={reviewLoading}
            >

              {reviewLoading
                ? "Submitting..."
                : "Submit Review"}

            </button>

          </form>

        </div>

      </section>


      {/* BACK TO EXPLORE */}

      <div className="back-to-explore">

        <Link to="/explore">
          ← Back to Explore Books
        </Link>

      </div>

    </div>

  );

}

export default BookDetails;