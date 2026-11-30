const CART_STORAGE_KEY = "vlexmart-cart";
const ORDERS_STORAGE_KEY = "vlexmart-demo-orders";
const deliveryForm = document.querySelector("#delivery-form");
const summaryItems = document.querySelector(".summary-items");
const checkoutLayout = document.querySelector(".checkout-layout");
const checkoutIntro = document.querySelector(".checkout-intro");
const confirmation = document.querySelector(".order-confirmation");
const checkoutError = document.querySelector(".checkout-error");
const placeOrderButton = document.querySelector(".place-order-button");
const orderCart = readCart();

function readCart() {
    try {
        const storedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
        return Array.isArray(storedCart)
            ? storedCart.filter((item) =>
                item &&
                typeof item.name === "string" &&
                typeof item.image === "string" &&
                Number.isFinite(item.price) &&
                item.price >= 0
            )
            : [];
    } catch (error) {
        console.error("Could not read the saved cart.", error);
        return [];
    }
}

function formatPrice(price) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0
    }).format(price);
}

function renderSummary() {
    if (!orderCart.length) {
        summaryItems.innerHTML = '<p class="checkout-empty">Your cart is empty. <a href="index.html#products">Browse products</a></p>';
        document.querySelector(".summary-subtotal").textContent = "$0";
        document.querySelector(".summary-total").textContent = "$0";
        placeOrderButton.disabled = true;
        checkoutError.textContent = "Add at least one product before placing an order.";
        return;
    }

    orderCart.forEach((item) => {
        const row = document.createElement("article");
        row.className = "summary-product";

        const image = document.createElement("img");
        image.src = item.image;
        image.alt = "";

        const name = document.createElement("h3");
        name.textContent = item.name;

        const price = document.createElement("strong");
        price.textContent = formatPrice(item.price);

        row.append(image, name, price);
        summaryItems.append(row);
    });

    const total = orderCart.reduce((sum, item) => sum + item.price, 0);
    document.querySelector(".summary-subtotal").textContent = formatPrice(total);
    document.querySelector(".summary-total").textContent = formatPrice(total);
}

deliveryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    checkoutError.textContent = "";

    if (!orderCart.length) {
        checkoutError.textContent = "Your cart is empty. Add a product before placing an order.";
        return;
    }

    if (!deliveryForm.reportValidity()) return;

    const formData = new FormData(deliveryForm);
    const customerName = `${formData.get("firstName")} ${formData.get("lastName")}`.trim();
    const orderNumber = `VLX-${Date.now().toString().slice(-8)}`;
    const orderAddress = `${formData.get("address")}, ${formData.get("city")}, ${formData.get("region")} ${formData.get("postalCode")}, ${formData.get("country")}`;
    const orderTotal = orderCart.reduce((sum, item) => sum + item.price, 0);
    const order = {
        reference: orderNumber,
        placedAt: new Date().toISOString(),
        items: orderCart.map(({ name, price, image }) => ({ name, price, image })),
        total: orderTotal
    };
    let existingOrders;

    try {
        const storedOrders = sessionStorage.getItem(ORDERS_STORAGE_KEY);
        existingOrders = storedOrders ? JSON.parse(storedOrders) : [];
        if (!Array.isArray(existingOrders)) throw new TypeError("Saved order history is not a list.");

        sessionStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([order, ...existingOrders].slice(0, 20)));
        localStorage.removeItem(CART_STORAGE_KEY);
    } catch (error) {
        console.error("Could not save the demo order.", error);
        if (existingOrders) {
            try {
                sessionStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(existingOrders));
            } catch (rollbackError) {
                console.error("Could not restore the demo order history after checkout failed.", rollbackError);
            }
        }
        checkoutError.textContent = "We couldn't save this demo order in your browser. Your cart is unchanged; please try again.";
        return;
    }

    placeOrderButton.disabled = true;
    checkoutLayout.hidden = true;
    checkoutIntro.hidden = true;
    confirmation.hidden = false;
    confirmation.querySelector(".confirmation-copy").textContent =
        `Thanks, ${customerName}. Your ${formatPrice(orderTotal)} cash-on-delivery order is ready for delivery to ${orderAddress}.`;
    confirmation.querySelector(".confirmation-number").textContent = `Order reference: ${orderNumber}`;
    window.scrollTo({ top: 0, behavior: "smooth" });
});

renderSummary();
