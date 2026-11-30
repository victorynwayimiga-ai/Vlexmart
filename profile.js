const profileName = sessionStorage.getItem("vlexmart-demo-name") || "VlexMart member";
const profileEmail = sessionStorage.getItem("vlexmart-demo-email") || "";
const profileOrderList = document.querySelector(".profile-order-list");
const profileOrderEmpty = document.querySelector(".profile-order-empty");
const profileOrderError = document.querySelector(".profile-order-error");

document.querySelector(".profile-account-name").textContent = profileName;
document.querySelector(".profile-account-email").textContent = profileEmail;
document.querySelector(".profile-large-avatar").textContent = profileName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toLocaleUpperCase())
    .join("") || "V";

function formatPrice(price) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0
    }).format(price);
}

function readRecentOrders() {
    try {
        const storedOrders = JSON.parse(sessionStorage.getItem("vlexmart-demo-orders") || "[]");
        if (!Array.isArray(storedOrders)) throw new TypeError("Saved order history is not a list.");
        return storedOrders.filter((order) =>
            order &&
            typeof order.reference === "string" &&
            typeof order.placedAt === "string" &&
            Number.isFinite(Date.parse(order.placedAt)) &&
            Array.isArray(order.items) &&
            Number.isFinite(order.total) &&
            order.items.every((item) =>
                item &&
                typeof item.name === "string" &&
                Number.isFinite(item.price) &&
                item.price >= 0
            )
        );
    } catch (error) {
        console.error("Could not read recent demo orders.", error);
        profileOrderError.hidden = false;
        return null;
    }
}

function renderRecentOrders() {
    const orders = readRecentOrders();
    if (orders === null) return;

    orders.sort((first, second) => Date.parse(second.placedAt) - Date.parse(first.placedAt));
    if (!orders.length) {
        profileOrderEmpty.hidden = false;
        return;
    }

    orders.forEach((order) => {
        const card = document.createElement("article");
        card.className = "profile-order-card";

        const header = document.createElement("div");
        header.className = "profile-order-card-header";

        const reference = document.createElement("strong");
        reference.textContent = `Order ${order.reference}`;

        const date = document.createElement("time");
        date.dateTime = order.placedAt;
        date.textContent = new Intl.DateTimeFormat("en-US", {
            dateStyle: "medium",
            timeStyle: "short"
        }).format(new Date(order.placedAt));
        header.append(reference, date);

        const items = document.createElement("ul");
        items.className = "profile-order-items";
        order.items.forEach((item) => {
            const row = document.createElement("li");
            const itemName = document.createElement("span");
            itemName.textContent = item.name;
            const itemPrice = document.createElement("strong");
            itemPrice.textContent = formatPrice(item.price);
            row.append(itemName, itemPrice);
            items.append(row);
        });

        const total = document.createElement("div");
        total.className = "profile-order-total";
        const totalLabel = document.createElement("span");
        totalLabel.textContent = "Demo order total";
        const totalPrice = document.createElement("strong");
        totalPrice.textContent = formatPrice(order.total);
        total.append(totalLabel, totalPrice);

        card.append(header, items, total);
        profileOrderList.append(card);
    });
}

renderRecentOrders();
