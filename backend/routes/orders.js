import { randomUUID } from "crypto";
import express from "express";
import { connectToDatabase } from "../db/mongoConnection.js";

const router = express.Router();

router.get("/", async (request, response) => {
    try {
        const database = await connectToDatabase();
        const ordersCollection = database.collection("orders");

        const orders = await ordersCollection
            .find({})
            .sort({ createdAt: -1 })
            .toArray();

        response.json(orders);
    } catch (error) {
        console.error("Failed to retrieve orders:", error);

        response.status(500).json({
            message: "Failed to retrieve orders.",
        });
    }
});

router.get("/:id", async (request, response) => {
    try {
        const database = await connectToDatabase();
        const ordersCollection = database.collection("orders");

        const order = await ordersCollection.findOne({
            id: request.params.id,
        });

        if (!order) {
            return response.status(404).json({
                message: "Order not found.",
            });
        }

        return response.json(order);
    } catch (error) {
        console.error("Failed to retrieve order:", error);

        return response.status(500).json({
            message: "Failed to retrieve order.",
        });
    }
});

router.post("/", async (request, response) => {
    try {
        const database = await connectToDatabase();
        const ordersCollection = database.collection("orders");

        const newOrder = {
            ...request.body,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        const existingPo = await ordersCollection.findOne({
            poNumber: newOrder.poNumber,
        });

        if (existingPo) {
            return response.status(409).json({
                message: `PO Number ${newOrder.poNumber} already exists.`,
            });
        }


        const existingId = await ordersCollection.findOne({
            id: newOrder.id,
        });

        if (existingId) {
            return response.status(409).json({
                message: "An order with this ID already exists.",
            });
        }

        await ordersCollection.insertOne(newOrder);

        return response.status(201).json(newOrder);
    } catch (error) {
        console.error("Failed to create order:", error);

        return response.status(500).json({
            message: "Failed to create order.",
        });
    }
});
router.post("/bulk", async (request, response) => {
    try {
        const { orders } = request.body;

        if (!Array.isArray(orders) || orders.length === 0) {
            return response.status(400).json({
                message: "Orders must be a non-empty array.",
            });
        }

        if (orders.length > 200) {
            return response.status(400).json({
                message:
                    "A maximum of 200 orders can be uploaded at once.",
            });
        }

        const database = await connectToDatabase();
        const ordersCollection =
            database.collection("orders");

        const skippedOrders = [];
        const uniqueOrders = [];

        // Store the first CSV line where each PO Number appears.
        const seenPoNumbers = new Map();

        orders.forEach((order, index) => {
            // Line 1 is the CSV header,
            // so the first order starts on Line 2.
            const lineNumber = index + 2;

            const poNumber = order.poNumber?.trim();

            if (!poNumber) {
                skippedOrders.push({
                    lineNumber,
                    poNumber: "",
                    reason: "PO Number is required.",
                });

                return;
            }

            // Duplicate inside the uploaded CSV.
            if (seenPoNumbers.has(poNumber)) {
                const firstLine =
                    seenPoNumbers.get(poNumber);

                skippedOrders.push({
                    lineNumber,
                    poNumber,
                    reason:
                        `Duplicate of Line ${firstLine} ` +
                        "in uploaded CSV.",
                });

                return;
            }

            // Remember the first occurrence.
            seenPoNumbers.set(
                poNumber,
                lineNumber,
            );

            uniqueOrders.push({
                ...order,
                poNumber,
                lineNumber,
            });
        });

        // Check whether the remaining PO Numbers
        // already exist in MongoDB.
        const poNumbers = uniqueOrders.map(
            (order) => order.poNumber,
        );

        const existingOrders =
            poNumbers.length > 0
                ? await ordersCollection
                    .find({
                        poNumber: {
                            $in: poNumbers,
                        },
                    })
                    .toArray()
                : [];

        const existingPoNumbers = new Set(
            existingOrders.map(
                (order) => order.poNumber,
            ),
        );

        const ordersToInsert = [];

        uniqueOrders.forEach((order) => {
            if (
                existingPoNumbers.has(
                    order.poNumber,
                )
            ) {
                skippedOrders.push({
                    lineNumber: order.lineNumber,
                    poNumber: order.poNumber,
                    reason:
                        "Already exists in the system.",
                });

                return;
            }

            ordersToInsert.push(order);
        });

        const now = new Date();

        // Remove temporary lineNumber before saving.
        const newOrders = ordersToInsert.map(
            ({ lineNumber, ...order }) => ({
                ...order,
                id: order.id || randomUUID(),
                createdAt: now,
                updatedAt: now,
            }),
        );

        if (newOrders.length > 0) {
            await ordersCollection.insertMany(
                newOrders,
            );
        }

        // Keep skipped results in CSV line order.
        skippedOrders.sort(
            (a, b) =>
                a.lineNumber - b.lineNumber,
        );

        return response.status(201).json({
            message:
                `${newOrders.length} orders imported. ` +
                `${skippedOrders.length} orders skipped.`,
            orders: newOrders,
            skippedOrders,
        });
    } catch (error) {
        console.error(
            "Failed to import orders:",
            error,
        );

        return response.status(500).json({
            message: "Failed to import orders.",
        });
    }
});

router.put("/:id", async (request, response) => {
    try {
        const database = await connectToDatabase();
        const ordersCollection = database.collection("orders");

        const currentOrder = await ordersCollection.findOne({
            id: request.params.id,
        });

        if (!currentOrder) {
            return response.status(404).json({
                message: "Order not found.",
            });
        }

        const poNumber = request.body.poNumber?.trim();

        const duplicatePo = await ordersCollection.findOne({
            poNumber,
            _id: {
                $ne: currentOrder._id,
            },
        });
        const exactMatches = await ordersCollection
            .find({
                poNumber,
            })
            .toArray();

        console.log(
            "Exact PO matches:",
            exactMatches.map((order) => ({
                id: order.id,
                poNumber: JSON.stringify(order.poNumber),
                _id: order._id.toString(),
            })),
        );

        console.log(
            "Duplicate found:",
            duplicatePo
                ? {
                    id: duplicatePo.id,
                    poNumber: JSON.stringify(
                        duplicatePo.poNumber
                    ),
                    _id: duplicatePo._id.toString(),
                }
                : null,
        );

        if (duplicatePo) {
            return response.status(409).json({
                message: `PO Number ${poNumber} already exists.`,
            });
        }

        const updatedOrder = {
            ...request.body,
            poNumber,
            id: request.params.id,
            updatedAt: new Date(),
        };

        delete updatedOrder._id;
        delete updatedOrder.createdAt;

        const result = await ordersCollection.findOneAndUpdate(
            {
                id: request.params.id,
            },
            {
                $set: updatedOrder,
            },
            {
                returnDocument: "after",
            },
        );

        if (!result) {
            return response.status(404).json({
                message: "Order not found.",
            });
        }

        return response.json(result);
    } catch (error) {
        console.error("Failed to update order:", error);

        return response.status(500).json({
            message: "Failed to update order.",
        });
    }
});
router.delete("/:id", async (request, response) => {
    try {
        const database = await connectToDatabase();
        const ordersCollection = database.collection("orders");

        const result = await ordersCollection.deleteOne({
            id: request.params.id,
        });

        if (result.deletedCount === 0) {
            return response.status(404).json({
                message: "Order not found.",
            });
        }

        return response.status(204).send();
    } catch (error) {
        console.error("Failed to delete order:", error);

        return response.status(500).json({
            message: "Failed to delete order.",
        });
    }
});

export default router;