const books = [
    { id: 1, title: "Introduction to Computer Science", price: 65.99 },
    { id: 2, title: "Java Programming", price: 79.99 },
    { id: 3, title: "College Algebra", price: 54.99 },
    { id: 4, title: "Understanding Psychology", price: 69.99 },
    { id: 5, title: "Principles of Economics", price: 74.99 },
    { id: 6, title: "Introduction to Biology", price: 59.99 }
];

function getStoredCart() {
    const storedCart = JSON.parse(localStorage.getItem("cart") || "[]");

    if (!Array.isArray(storedCart)) return [];

    return storedCart.filter(item =>
        item &&
        Number.isInteger(item.id) &&
        Number.isInteger(item.quantity) &&
        item.quantity >= 1 &&
        item.quantity <= 99 &&
        books.some(book => book.id === item.id)
    );
}

let cart = getStoredCart();

function appendOrderItem(container, title, quantity, subtotal) {
    const listItem = document.createElement("li");
    const description = document.createElement("span");
    const price = document.createElement("strong");

    description.textContent = `${title} x ${quantity}`;
    price.textContent = "$" + subtotal.toFixed(2);

    listItem.appendChild(description);
    listItem.appendChild(price);
    container.appendChild(listItem);
}

function displayOrder() {
    const itemsContainer = document.getElementById("checkout-items");
    const totalContainer = document.getElementById("checkout-total");
    const orderSummary = document.querySelector(".order-summary");
    const checkoutForm = document.getElementById("checkout-form");
    const emptyCart = document.getElementById("empty-cart");

    itemsContainer.innerHTML = "";

    let total = 0;

    cart.forEach(item => {
        const book = books.find(book => book.id === item.id);

        if (!book) return;

        const subtotal = book.price * item.quantity;
        total += subtotal;
        appendOrderItem(itemsContainer, book.title, item.quantity, subtotal);
    });

    totalContainer.textContent = "Total: $" + total.toFixed(2);

    const hasItems = cart.length > 0;
    orderSummary.hidden = !hasItems;
    checkoutForm.hidden = !hasItems;
    emptyCart.hidden = hasItems;
}

function validateCustomerInfo() {
    const nameField = document.getElementById("name");
    const emailField = document.getElementById("email");
    const addressField = document.getElementById("address");
    const phoneField = document.getElementById("phone");

    nameField.value = nameField.value.trim();
    emailField.value = emailField.value.trim();
    addressField.value = addressField.value.trim();
    phoneField.value = phoneField.value.trim();

    nameField.setCustomValidity(
        nameField.value.length >= 2 ? "" : "Enter your full name."
    );
    emailField.setCustomValidity(
        emailField.validity.typeMismatch ? "Enter a valid email address." : ""
    );
    addressField.setCustomValidity(
        addressField.value.length >= 5 ? "" : "Enter a complete delivery address."
    );

    const phoneDigits = phoneField.value.replace(/\D/g, "");
    const validPhoneFormat = /^[+0-9().\s-]+$/.test(phoneField.value);
    const validPhoneLength = phoneDigits.length >= 7 && phoneDigits.length <= 15;
    phoneField.setCustomValidity(
        validPhoneFormat && validPhoneLength
            ? ""
            : "Enter a valid phone number with 7 to 15 digits."
    );

    return document.getElementById("checkout-form").reportValidity();
}

function generateOrderNumber() {
    const timestamp = Date.now().toString(36).toUpperCase();
    const randomPart = typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID().slice(0, 8).toUpperCase()
        : Math.random().toString(36).slice(2, 10).toUpperCase();

    return `CB-${timestamp}-${randomPart}`;
}

function showConfirmation(order) {
    document.getElementById("checkout-form").hidden = true;
    document.querySelector(".order-summary").hidden = true;

    document.getElementById("confirmation-name").textContent = order.customer.name;
    document.getElementById("order-number").textContent =
        "Order number: " + order.orderNumber;
    document.getElementById("confirmation-date").textContent =
        "Placed on " + order.date;
    document.getElementById("confirmation-email").textContent =
        "Order details for " + order.customer.email;

    const itemsContainer = document.getElementById("confirmation-items");
    itemsContainer.innerHTML = "";

    order.items.forEach(item => {
        const book = books.find(book => book.id === item.id);
        if (!book) return;

        appendOrderItem(
            itemsContainer,
            book.title,
            item.quantity,
            book.price * item.quantity
        );
    });

    document.getElementById("confirmation-total").textContent =
        "Order total: $" + order.total.toFixed(2);
    document.getElementById("confirmation").hidden = false;
}

document.getElementById("checkout-form").addEventListener("input", function(event) {
    if (event.target.matches("input, textarea")) {
        event.target.setCustomValidity("");
    }
});

document.getElementById("checkout-form").addEventListener("submit", function(event) {
    event.preventDefault();

    cart = getStoredCart();
    displayOrder();

    if (cart.length === 0 || !validateCustomerInfo()) return;

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const address = document.getElementById("address").value;
    const phone = document.getElementById("phone").value;
    const items = cart.map(item => ({ id: item.id, quantity: item.quantity }));
    const total = items.reduce((sum, item) => {
        const book = books.find(book => book.id === item.id);
        return sum + book.price * item.quantity;
    }, 0);

    const order = {
        orderNumber: generateOrderNumber(),
        customer: { name, email, address, phone },
        items,
        total,
        date: new Date().toLocaleDateString()
    };

    showConfirmation(order);
    console.info("Simulated order placed:", {
        orderNumber: order.orderNumber,
        itemCount: order.items.length,
        total: order.total
    });

    localStorage.removeItem("cart");
});

displayOrder();
