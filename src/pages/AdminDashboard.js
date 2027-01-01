import React, { useEffect, useState } from "react";
import "../styles/AdminDashboard.css";

function AdminDashboard() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);

  const [profile, setProfile] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    author: "",
    category: "",
    rating: 0,
    year: "",
    popularity: 0,
    available: 1,
    copies: 1,
    isbn: "",
    description: ""
  });

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  // GET ALL BOOKS
  const fetchBooks = async () => {
    try {
      const response = await fetch("https://bookify-production-84f2fda4.up.railway.app/books");
      const data = await response.json();

      if (response.ok) {
        setBooks(Array.isArray(data) ? data : data.books || []);
      }
    } catch (error) {
      console.error("Error loading books:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  // HANDLE TEXT INPUTS
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // HANDLE IMAGE SELECTION
  const handleImageChange = (event) => {
    setProfile(event.target.files[0] || null);
  };

  // RESET FORM
  const resetForm = () => {
    setFormData({
      title: "",
      author: "",
      category: "",
      rating: 0,
      year: "",
      popularity: 0,
      available: 1,
      copies: 1,
      isbn: "",
      description: ""
    });

    setProfile(null);
    setEditingId(null);

    const fileInput = document.getElementById("book-cover");

    if (fileInput) {
      fileInput.value = "";
    }
  };

  // ADD OR UPDATE BOOK
  const handleSubmit = async (event) => {
    event.preventDefault();

    // CREATE FORMDATA OBJECT
    const data = new FormData();

    data.append("title", formData.title);
    data.append("author", formData.author);
    data.append("category", formData.category);
    data.append("rating", formData.rating);
    data.append("year", formData.year);
    data.append("popularity", formData.popularity);
    data.append("available", formData.available);
    data.append("copies", formData.copies);
    data.append("isbn", formData.isbn);
    data.append("description", formData.description);

    // ADD IMAGE
    if (profile) {
      data.append("cover", profile);
    }

    try {
      const url = editingId
        ? `https://bookify-production-84f2fda4.up.railway.app/books/${editingId}`
        : "https://bookify-production-84f2fda4.up.railway.app/books";

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",

        headers: {
          Authorization: `Bearer ${token}`
        },

        body: data
      });

      const result = await response.json();

      if (!response.ok) {
        alert(result.message || "Operation failed!");
        return;
      }

      alert(
        editingId
          ? "Book updated successfully!"
          : "Book added successfully!"
      );

      resetForm();
      await fetchBooks();

    } catch (error) {
      console.error("Error saving book:", error);
      alert("Something went wrong!");
    }
  };

  // LOAD BOOK INTO EDIT FORM
  const editBook = (book) => {
    setEditingId(book.id);
    setProfile(null);

    setFormData({
      title: book.title || "",
      author: book.author || "",
      category: book.category || "",
      rating: book.rating ?? 0,
      year: book.year ?? "",
      popularity: book.popularity ?? 0,
      available: book.available ?? 1,
      copies: book.copies ?? 0,
      isbn: book.isbn || "",
      description: book.description || ""
    });

    const fileInput = document.getElementById("book-cover");

    if (fileInput) {
      fileInput.value = "";
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // DELETE BOOK
  const deleteBook = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this book?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `https://bookify-production-84f2fda4.up.railway.app/books/${id}`,
        {
          method: "DELETE",

          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const result = await response.json();

      if (!response.ok) {
        alert(result.message || "Could not delete book.");
        return;
      }

      alert("Book deleted successfully!");

      if (editingId === id) {
        resetForm();
      }

      await fetchBooks();

    } catch (error) {
      console.error("Error deleting book:", error);
      alert("Something went wrong!");
    }
  };

  // CHECK ADMIN ACCESS
  if (!token || !user || user.role !== "admin") {
    return (
      <div className="admin-dashboard">
        <h2>Access denied!</h2>
        <p>Please login with an administrator account.</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">

      <h1>Admin Dashboard</h1>

      <p>Manage your BOOKIFY book collection.</p>

      {/* ADD / EDIT BOOK FORM */}
      <section className="admin-form-section">

        <h2>
          {editingId ? "Edit Book" : "Add a New Book"}
        </h2>

        <form onSubmit={handleSubmit}>

          <input
            type="text"
            name="title"
            placeholder="Book Title"
            value={formData.title}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="author"
            placeholder="Author"
            value={formData.author}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="category"
            placeholder="Category"
            value={formData.category}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="rating"
            placeholder="Rating (0-5)"
            min="0"
            max="5"
            step="0.1"
            value={formData.rating}
            onChange={handleChange}
          />

          <input
            type="number"
            name="year"
            placeholder="Publication Year"
            min="0"
            value={formData.year}
            onChange={handleChange}
          />

          <input
            type="number"
            name="popularity"
            placeholder="Popularity"
            min="0"
            value={formData.popularity}
            onChange={handleChange}
          />

          <input
            type="number"
            name="copies"
            placeholder="Number of Copies"
            min="0"
            value={formData.copies}
            onChange={handleChange}
            required
          />

          <select
            name="available"
            value={formData.available}
            onChange={handleChange}
          >
            <option value="1">Available</option>
            <option value="0">Not Available</option>
          </select>

          <input
            type="text"
            name="isbn"
            placeholder="ISBN"
            value={formData.isbn}
            onChange={handleChange}
          />

          <textarea
            name="description"
            placeholder="Book Description"
            value={formData.description}
            onChange={handleChange}
          />

          {/* BOOK COVER UPLOAD */}
          <label htmlFor="book-cover">
            Book Cover Image
          </label>

          <input
            type="file"
            id="book-cover"
            accept="image/*"
            onChange={handleImageChange}
            required={!editingId}
          />

          {profile && (
            <p>
              Selected image: {profile.name}
            </p>
          )}

          <button type="submit">
            {editingId ? "Update Book" : "Add Book"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
            >
              Cancel Editing
            </button>
          )}

        </form>

      </section>

      {/* BOOKS LIST */}
      <section className="admin-books-section">

        <h2>Manage Books ({books.length})</h2>

        {loading ? (
          <p>Loading books...</p>
        ) : books.length === 0 ? (
          <p>No books found.</p>
        ) : (

          <div className="admin-books-list">

            {books.map((book) => (

              <div
                className="admin-book-card"
                key={book.id}
              >

                {/* DISPLAY UPLOADED COVER */}
                {book.cover && (
                  <img
                    src={`https://bookify-production-84f2fda4.up.railway.app/uploads/${book.cover}`}
                    alt={book.title}
                    style={{
                      width: "100%",
                      maxHeight: "220px",
                      objectFit: "contain",
                      marginBottom: "15px"
                    }}
                  />
                )}

                <h3>{book.title}</h3>

                <p>
                  <strong>Author:</strong> {book.author}
                </p>

                <p>
                  <strong>Category:</strong> {book.category}
                </p>

                <p>
                  <strong>Rating:</strong> {book.rating}
                </p>

                <p>
                  <strong>Year:</strong> {book.year}
                </p>

                <p>
                  <strong>Copies:</strong> {book.copies}
                </p>

                <p>
                  <strong>Status:</strong>{" "}
                  {Number(book.available) === 1
                    ? "Available"
                    : "Not Available"}
                </p>

                <button onClick={() => editBook(book)}>
                  Edit Book
                </button>

                <button
                  onClick={() => deleteBook(book.id)}
                  className="delete-book-button"
                >
                  Delete Book
                </button>

              </div>

            ))}

          </div>

        )}

      </section>

    </div>
  );
}

export default AdminDashboard;