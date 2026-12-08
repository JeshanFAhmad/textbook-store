
const books = [
    {
        id: 1,
        title: "Introduction to Computer Science",
        subject: "Computer Science",
        author: "John Smith",
        price: 65.99
    },
    {
        id: 2,
        title: "Java Programming",
        subject: "Programming",
        author: "Daniel Liang",
        price: 79.99
    },
    {
        id: 3,
        title: "College Algebra",
        subject: "Mathematics",
        author: "Robert Blitzer",
        price: 54.99
    },
    {
        id: 4,
        title: "Understanding Psychology",
        subject: "Psychology",
        author: "David Myers",
        price: 69.99
    },
    {
        id: 5,
        title: "Principles of Economics",
        subject: "Economics",
        author: "N. Gregory Mankiw",
        price: 74.99
    },
    {
        id: 6,
        title: "Introduction to Biology",
        subject: "Biology",
        author: "Peter Raven",
        price: 59.99
    }
];

let cart = JSON.parse(localStorage.getItem("cart")) || [];

function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
}

function displayBooks(searchText = "") {
    const bookList = document.getElementById("book-list");

    const filteredBooks = books.filter(book =>
        (
            book.title + " " +
            book.subject + " " +
            book.author
        )
            .toLowerCase()
            .includes(searchText.toLowerCase())
    );

    bookList.innerHTML = "";

    if (filteredBooks.length === 0) {
        bookList.innerHTML = `
            <p class="no-results">
                No textbooks found. Try another search.
            </p>
        `;
        return;
    }

    filteredBooks.forEach(book => {
        bookList.innerHTML += `
            <article class="book-card">

                <div class="book-cover">
                    <span class="book-cover__subject">
                        ${book.subject}
                    </span>

                    <span class="book-cover__title">
                        ${book.title}
                    </span>

                    <span class="book-cover__edition">
                        CAMPUS BOOKS COLLECTION
                    </span>
                </div>

                <div class="book-info">

                    <p class="book-subject">
                        ${book.subject}
                    </p>

                    <h3>${book.title}</h3>

                    <p class="book-author">
                        By ${book.author}
                    </p>

                    <div class="book-card__purchase">

                        <strong class="book-price">
                            $${book.price.toFixed(2)}
                        </strong>

                        <button
                            type="button"
                            class="button"
                            onclick="addToCart(${book.id})"
                        >
                            Add to Cart
                        </button>

                    </div>

                </div>

            </article>
        `;
    });
}

function addToCart(bookId) {
    const existingItem = cart.find(
        item => item.id === bookId
    );

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: bookId,
            quantity: 1
        });
    }

    saveCart();
    displayCart();
}

function displayCart() {
    const cartItems = document.getElementById("cart-items");
    const cartTotal = document.getElementById("cart-total");
    const cartCount = document.getElementById("cart-count");

    cartItems.innerHTML = "";

    let total = 0;
    let count = 0;

    cart.forEach(item => {
        const book = books.find(
            book => book.id === item.id
        );

        if (!book) return;

        const subtotal = book.price * item.quantity;

        total += subtotal;
        count += item.quantity;

        cartItems.innerHTML += `
            <div class="cart-item">

                <div>
                    <strong>${book.title}</strong>
                    <p>$${book.price.toFixed(2)} each</p>
                </div>

                <div
                    class="quantity-control"
                    aria-label="Quantity for ${book.title}"
                >

                    <button
                        type="button"
                        class="quantity-button"
                        aria-label="Decrease quantity"
                        onclick="changeQuantity(${item.id}, -1)"
                        ${item.quantity <= 1 ? "disabled" : ""}
                    >
                        &#8722;
                    </button>

                    <input
                        type="number"
                        min="1"
                        max="99"
                        value="${item.quantity}"
                        aria-label="Quantity of ${book.title}"
                        onchange="updateQuantity(${item.id}, this.value)"
                    >

                    <button
                        type="button"
                        class="quantity-button"
                        aria-label="Increase quantity"
                        onclick="changeQuantity(${item.id}, 1)"
                        ${item.quantity >= 99 ? "disabled" : ""}
                    >
                        &#43;
                    </button>

                </div>

                <strong>$${subtotal.toFixed(2)}</strong>

                <button
                    type="button"
                    class="remove-button"
                    onclick="removeFromCart(${item.id})"
                >
                    Remove
                </button>

            </div>
        `;
    });

    if (count === 0) {
        cartItems.innerHTML = `
            <p>Your cart is empty.</p>
        `;
    }

    cartTotal.textContent =
        "Total: $" + total.toFixed(2);

    cartCount.textContent = count;

    document.getElementById("checkout-button").hidden =
        count === 0;
}

function changeQuantity(bookId, change) {
    const item = cart.find(
        item => item.id === bookId
    );

    if (!item) return;

    updateQuantity(
        bookId,
        item.quantity + change
    );
}

function updateQuantity(bookId, quantity) {
    const item = cart.find(
        item => item.id === bookId
    );

    if (!item) return;

    const parsedQuantity = Number.parseInt(quantity, 10);

    const newQuantity = Math.max(
        1,
        Math.min(99, parsedQuantity || 1)
    );

    item.quantity = newQuantity;

    saveCart();
    displayCart();
}

function removeFromCart(bookId) {
    cart = cart.filter(
        item => item.id !== bookId
    );

    saveCart();
    displayCart();
}

document.getElementById("search").addEventListener(
    "input",
    function() {
        displayBooks(this.value);
    }
);

displayBooks();
displayCart();
