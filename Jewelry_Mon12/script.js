let products = [
    { name: "Diamond Ring", price: 4500, description: "Elegant ring", image: "../Assets/ring.jpg" },
    { name: "Gold Necklace", price: 5500, description: "Luxury necklace", image: "../Assets/necklace.jpg" },
    { name: "Silver Bracelet", price: 3500, description: "Stylish bracelet", image: "../Assets/bracelet.jpg" }
];

if (!localStorage.getItem("AllProducts")) {
    localStorage.setItem("AllProducts", JSON.stringify(products));
}

function loadProducts() {
    let productList = JSON.parse(localStorage.getItem("AllProducts")) || [];
    let container = document.getElementById("productContainer");

    if (!container) return;

    container.innerHTML = "";

    productList.forEach(p => {
        container.innerHTML += `
        <div class="product">
            <img src="${p.image}" width="150">
            <h3>${p.name}</h3>
            <p>$${p.price}</p>
            <p>${p.description}</p>
            <button onclick="addToCart('${p.name}')">Add to Cart</button>
        </div>`;
    });
}


let cart = JSON.parse(localStorage.getItem("Cart")) || [];

function addToCart(name) {
    let products = JSON.parse(localStorage.getItem("AllProducts"));
    let product = products.find(p => p.name === name);

    let item = cart.find(p => p.name === name);

    if (item) {
        item.quantity++;
    } else {
        cart.push({ name: product.name, price: product.price, quantity: 1 });
    }

    localStorage.setItem("Cart", JSON.stringify(cart));
    alert(name + " added to cart!");
}

function displayCart() {
    let table = document.getElementById("cartTable");
    if (!table) return;

    table.innerHTML = "";
    let subtotal = 0;

    cart.forEach((item, index) => {
        let total = item.price * item.quantity;
        subtotal += total;

        table.innerHTML += `
        <tr>
            <td>${item.name}</td>
            <td>${item.price}</td>
            <td>
                <input type="number" value="${item.quantity}" min="1"
                onchange="updateQuantity(${index}, this.value)">
            </td>
            <td>${total}</td>
            <td><button onclick="removeItem(${index})">X</button></td>
        </tr>`;
    });

    let tax = subtotal * 0.15;
    let discount = subtotal > 10000 ? subtotal * 0.1 : 0;
    let grandTotal = subtotal + tax - discount;

    document.getElementById("subtotal").innerText = subtotal.toFixed(2);
    document.getElementById("tax").innerText = tax.toFixed(2);
    document.getElementById("discount").innerText = discount.toFixed(2);
    document.getElementById("grandTotal").innerText = grandTotal.toFixed(2);
}

function updateQuantity(index, qty) {
    cart[index].quantity = parseInt(qty);
    localStorage.setItem("Cart", JSON.stringify(cart));
    displayCart();
}

function removeItem(index) {
    cart.splice(index, 1);
    localStorage.setItem("Cart", JSON.stringify(cart));
    displayCart();
}

function clearCart() {
    cart = [];
    localStorage.setItem("Cart", JSON.stringify(cart));
    displayCart();
}


let loginAttempts = 3;

function validateLogin() {

    let trn = document.getElementById("trn").value;
    let pass = document.getElementById("password").value;
    let errorBox = document.getElementById("error");

    let users = JSON.parse(localStorage.getItem("RegistrationData")) || [];

    let user = users.find(u => u.trn === trn && u.password === pass);

    if (user) {
        localStorage.setItem("CurrentUser", JSON.stringify(user));
        alert("Login successful!");
        window.location.href = "index.html";
        return false;
    }

    loginAttempts--;

    if (loginAttempts > 0) {
        errorBox.innerText = `Invalid TRN or Password. Attempts left: ${loginAttempts}`;
    } else {
        alert("Account locked. Redirecting to error page.");
        window.location.href = "error.html";
    }

    return false;
}

function clearLoginForm() {
    document.getElementById("loginForm").reset();
    document.getElementById("error").innerText = "";
}

function resetPassword() {

    let trn = prompt("Enter your TRN to reset password:");

    let users = JSON.parse(localStorage.getItem("RegistrationData")) || [];

    let userIndex = users.findIndex(u => u.trn === trn);

    if (userIndex === -1) {
        alert("TRN not found!");
        return;
    }

    let newPassword = prompt("Enter new password:");

    if (!newPassword) {
        alert("Password cannot be empty!");
        return;
    }

    users[userIndex].password = newPassword;

    localStorage.setItem("RegistrationData", JSON.stringify(users));

    alert("Password updated successfully!");
}


function checkout() {

    let user = JSON.parse(localStorage.getItem("CurrentUser"));

    if (!user) {
        alert("You must be logged in!");
        window.location.href = "login.html";
        return;
    }

    let name = document.getElementById("custName").value;
    let address = document.getElementById("address").value;
    let amountPaid = document.getElementById("amountPaid").value;

    if (!name || !address || !amountPaid) {
        alert("Please fill in all shipping details!");
        return;
    }

    let invoices = JSON.parse(localStorage.getItem("AllInvoices")) || [];
    let totals = calculateTotals();

    let invoice = {
        company: "Radiance Gem",

        invoiceNumber: "INV-" + Date.now(),
        date: new Date().toLocaleDateString(),

        trn: user.trn,

        shippingInfo: {
            name: name,
            address: address,
            amountPaid: amountPaid
        },

        purchasedItems: cart.map(item => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price,
            discount: 0
        })),

        subtotal: totals.subtotal,
        tax: totals.tax,
        discount: totals.discount,
        total: totals.total
    };

    invoices.push(invoice);
    localStorage.setItem("AllInvoices", JSON.stringify(invoices));

    clearCart();

    alert("Invoice generated and sent to your email!");
    alert("Invoice Number: " + invoice.invoiceNumber);

    window.location.href = "index.html";
}

function calculateTotals() {

    let subtotal = 0;

    cart.forEach(item => {
        subtotal += item.price * item.quantity;
    });

    let tax = subtotal * 0.15;
    let discount = subtotal > 10000 ? subtotal * 0.1 : 0;
    let total = subtotal + tax - discount;

    return { subtotal, tax, discount, total };
}


function ShowUserFrequency() {

    let users = JSON.parse(localStorage.getItem("RegistrationData")) || [];

    let male = 0, female = 0, other = 0;

    let age18_25 = 0, age26_35 = 0, age36_50 = 0, age50plus = 0;

    users.forEach(u => {

        if (u.gender === "Male") male++;
        else if (u.gender === "Female") female++;
        else other++;

        let age = parseInt(u.age);

        if (age >= 18 && age <= 25) age18_25++;
        else if (age >= 26 && age <= 35) age26_35++;
        else if (age >= 36 && age <= 50) age36_50++;
        else if (age > 50) age50plus++;
    });

    console.log("GENDER:");
    console.log("Male:", male);
    console.log("Female:", female);
    console.log("Other:", other);

    console.log("AGE GROUPS:");
    console.log("18-25:", age18_25);
    console.log("26-35:", age26_35);
    console.log("36-50:", age36_50);
    console.log("50+:", age50plus);
}

function ShowInvoices(trn = null) {

    let invoices = JSON.parse(localStorage.getItem("AllInvoices")) || [];

    if (trn) {
        console.log(invoices.filter(i => i.trn === trn));
    } else {
        console.log(invoices);
    }
}

function GetUserInvoices(trn) {

    let invoices = JSON.parse(localStorage.getItem("AllInvoices")) || [];

    return invoices.filter(i => i.trn === trn);
}


function closeCart() {
    window.location.href = "index.html";
}


document.addEventListener("DOMContentLoaded", () => {
    loadProducts();
    displayCart();
});