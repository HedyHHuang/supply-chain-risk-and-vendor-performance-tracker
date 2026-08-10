const ORDERS_URL = "/api/orders";

export async function getOrders() {
    const response = await fetch(ORDERS_URL);

    if (!response.ok) {
        throw new Error("Failed to fetch orders.");
    }

    return response.json();
}

export async function createOrder(orderData) {
    const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(orderData),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Failed to create order."
        );
    }

    return data;
}
export async function bulkCreateOrders(orders) {
    const response = await fetch("/api/orders/bulk", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ orders }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to import orders.");
    }

    return data;
}

export async function updateOrder(orderData) {
    const response = await fetch(
        `${ORDERS_URL}/${orderData.id}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(orderData),
        },
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Failed to update order."
        );
    }

    return data;
}

export async function deleteOrder(orderId) {
    const response = await fetch(`${ORDERS_URL}/${orderId}`, {
        method: "DELETE",
    });

    if (!response.ok) {
        throw new Error("Failed to delete order.");
    }
}