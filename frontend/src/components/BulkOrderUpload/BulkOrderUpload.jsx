import { useState } from "react";
import PropTypes from "prop-types";
import { calculateRisk } from "../../utils/calculateRisk";
import "./BulkOrderUpload.css";
import { bulkCreateOrders } from "../../services/ordersApi";

function BulkOrderUpload({ onOrdersImported }) {
    const [isOpen, setIsOpen] = useState(false);
    const [parsedOrders, setParsedOrders] = useState([]);
    const [validationErrors, setValidationErrors] = useState([]);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadMessage, setUploadMessage] = useState("");
    const [skippedOrders, setSkippedOrders] = useState([]);
    const handleFileChange = (event) => {
        const file = event.target.files[0];

        setParsedOrders([]);
        setValidationErrors([]);
        setUploadMessage("");
        setSkippedOrders([]);

        if (!file) {
            return;
        }

        if (!file.name.toLowerCase().endsWith(".csv")) {
            alert("Please upload a CSV file.");
            event.target.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = (event) => {
            const csvText = event.target.result;

            const lines = csvText
                .split(/\r?\n/)
                .filter((line) => line.trim() !== "");

            if (lines.length < 2) {
                alert("The CSV file does not contain any order data.");
                return;
            }

            const headers = lines[0]
                .split(",")
                .map((header) => header.trim());
            const requiredHeaders = [
                "poNumber",
                "vendorName",
                "itemName",
                "expectedDeliveryDate",
                "orderedQuantity",
            ];

            const missingHeaders = requiredHeaders.filter(
                (requiredHeader) => !headers.includes(requiredHeader)
            );

            if (missingHeaders.length > 0) {
                setValidationErrors([
                    `Missing required column(s): ${missingHeaders.join(", ")}`,
                ]);
                return;
            }

            const orders = lines.slice(1).map((line) => {
                const values = line
                    .split(",")
                    .map((value) => value.trim());

                const order = {};

                headers.forEach((header, index) => {
                    order[header] = values[index] ?? "";
                });

                return order;
            });
            const errors = [];

            const allowedIssueTypes = [
                "None",
                "Late Delivery",
                "Quantity Shortage",
                "Quality Issue",
            ];

            const allowedStatuses = [
                "Open",
                "In Progress",
                "Resolved",
            ];

            const normalizeDate = (dateValue) => {
                if (!dateValue) {
                    return "";
                }

                const value = String(dateValue)
                    .trim()
                    .replace(/^"|"$/g, "");

                // YYYY-MM-DD
                let match = value.match(
                    /^(\d{4})-(\d{1,2})-(\d{1,2})$/
                );

                if (match) {
                    const year = Number(match[1]);
                    const month = Number(match[2]);
                    const day = Number(match[3]);

                    const date = new Date(year, month - 1, day);

                    if (
                        date.getFullYear() === year &&
                        date.getMonth() === month - 1 &&
                        date.getDate() === day
                    ) {
                        return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                    }
                }

                // M/D/YYYY, MM/DD/YYYY, M/D/YY, MM/DD/YY
                match = value.match(
                    /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/
                );

                if (match) {
                    const month = Number(match[1]);
                    const day = Number(match[2]);

                    let year = Number(match[3]);

                    // Convert 2-digit year, e.g. 26 -> 2026
                    if (year < 100) {
                        year += 2000;
                    }

                    const date = new Date(year, month - 1, day);

                    if (
                        date.getFullYear() === year &&
                        date.getMonth() === month - 1 &&
                        date.getDate() === day
                    ) {
                        return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                    }
                }

                // Excel serial date, e.g. 46249
                if (/^\d{5}(\.\d+)?$/.test(value)) {
                    const excelSerial = Number(value);

                    const milliseconds =
                        Math.round(excelSerial - 25569) * 86400 * 1000;

                    const date = new Date(milliseconds);

                    if (!Number.isNaN(date.getTime())) {
                        return date.toISOString().split("T")[0];
                    }
                }

                return null;
            };

            orders.forEach((order, index) => {
                // +2 because CSV row 1 contains the headers.
                const rowNumber = index + 2;

                if (!order.poNumber) {
                    errors.push(`Row ${rowNumber}: PO Number is required.`);
                }

                if (!order.vendorName) {
                    errors.push(`Row ${rowNumber}: Vendor Name is required.`);
                }

                if (!order.itemName) {
                    errors.push(`Row ${rowNumber}: Item Name is required.`);
                }

                if (!order.expectedDeliveryDate) {
                    errors.push(
                        `Row ${rowNumber}: Expected Delivery Date is required.`
                    );
                } else {
                    const normalizedExpectedDate =
                        normalizeDate(order.expectedDeliveryDate);

                    if (!normalizedExpectedDate) {
                        errors.push(
                            `Row ${rowNumber}: Expected Delivery Date is not a valid date.`
                        );
                    } else {
                        order.expectedDeliveryDate = normalizedExpectedDate;
                    }
                }

                if (order.actualDeliveryDate) {
                    const normalizedActualDate =
                        normalizeDate(order.actualDeliveryDate);

                    if (!normalizedActualDate) {
                        errors.push(
                            `Row ${rowNumber}: Actual Delivery Date is not a valid date.`
                        );
                    } else {
                        order.actualDeliveryDate = normalizedActualDate;
                    }
                }

                if (
                    !order.orderedQuantity ||
                    Number.isNaN(Number(order.orderedQuantity)) ||
                    Number(order.orderedQuantity) <= 0
                ) {
                    errors.push(
                        `Row ${rowNumber}: Ordered Quantity must be greater than 0.`
                    );
                }

                if (
                    order.receivedQuantity &&
                    (
                        Number.isNaN(Number(order.receivedQuantity)) ||
                        Number(order.receivedQuantity) < 0
                    )
                ) {
                    errors.push(
                        `Row ${rowNumber}: Received Quantity must be 0 or greater.`
                    );
                }

                if (
                    order.issueType &&
                    !allowedIssueTypes.includes(order.issueType)
                ) {
                    errors.push(
                        `Row ${rowNumber}: Issue Type must be None, Late Delivery, Quantity Shortage, or Quality Issue.`
                    );
                }

                if (
                    order.status &&
                    !allowedStatuses.includes(order.status)
                ) {
                    errors.push(
                        `Row ${rowNumber}: Status must be Open, In Progress, or Resolved.`
                    );
                }
            });

            setParsedOrders(orders);
            setValidationErrors(errors);

            console.log("CSV headers:", headers);
            console.log("Parsed orders:", orders);

        };

        reader.readAsText(file);
    };
    const handleImportOrders = async () => {
        if (
            parsedOrders.length === 0 ||
            validationErrors.length > 0
        ) {
            return;
        }

        try {
            setIsUploading(true);
            setUploadMessage("");
            setSkippedOrders([]);

            const ordersToImport = parsedOrders.map((order) => {
                const normalizedOrder = {
                    ...order,
                    id: crypto.randomUUID(),
                    orderedQuantity: String(
                        Number(order.orderedQuantity)
                    ),
                    receivedQuantity:
                        order.receivedQuantity === ""
                            ? ""
                            : String(
                                Number(
                                    order.receivedQuantity
                                )
                            ),
                    issueType:
                        order.issueType || "None",
                    status:
                        order.status || "Open",
                };

                return {
                    ...normalizedOrder,
                    riskLevel:
                        calculateRisk(normalizedOrder),
                };
            });

            console.log("Sending orders to backend:", ordersToImport);

            const result =
                await bulkCreateOrders(ordersToImport);

            console.log("Bulk upload result:", result);
            console.log("Imported:", result?.orders?.length);
            console.log("Skipped:", result?.skippedOrders);

            setUploadMessage(result.message);

            setSkippedOrders(
                result.skippedOrders || []
            );

            onOrdersImported(result.orders);

        } catch (error) {
            setUploadMessage(error.message);
            setSkippedOrders([]);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <section className="bulk-order-upload">
            <button
                type="button"
                className="bulk-upload-button"
                onClick={() => setIsOpen((previousValue) => !previousValue)}
            >
                {isOpen ? "Close Bulk Upload" : "Bulk Upload Orders"}
            </button>

            {isOpen && (
                <div className="bulk-upload-content">
                    <p>
                        Upload multiple purchase orders using a CSV file.
                    </p>

                    <button
                        type="button"
                        onClick={() => {
                            const csvContent =
                                "poNumber,vendorName,itemName,expectedDeliveryDate,actualDeliveryDate,orderedQuantity,receivedQuantity,issueType,correctiveAction,status\n" +
                                "PO-1001,Pacific Food Supply,Frozen Mango Chunks,08/15/2026,08/15/2026,500,500,None,,Resolved\n" +
                                "PO-1002,Golden Produce,Fresh Oranges,08/18/2026,,300,0,Late Delivery,Follow up with vendor,Open";

                            const blob = new Blob([csvContent], {
                                type: "text/csv;charset=utf-8;",
                            });

                            const url = URL.createObjectURL(blob);

                            const link = document.createElement("a");
                            link.href = url;
                            link.setAttribute("download", "order-upload-template.csv");

                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);

                            URL.revokeObjectURL(url);
                        }}
                    >
                        Download CSV Template
                    </button>

                    <input
                        type="file"
                        accept=".csv"
                        onChange={handleFileChange}
                    />
                    {validationErrors.length > 0 && (
                        <div className="validation-errors">
                            <strong>Please fix the following issues:</strong>

                            <ul>
                                {validationErrors.map((error, index) => (
                                    <li key={index}>{error}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {parsedOrders.length > 0 && (
                        <div className="bulk-upload-preview">
                            <h3>
                                {validationErrors.length === 0
                                    ? `${parsedOrders.length} orders ready to upload`
                                    : `${parsedOrders.length} orders found`}
                            </h3>

                            <div className="preview-table-wrapper">
                                <table className="preview-table">
                                    <thead>
                                        <tr>
                                            <th>PO Number</th>
                                            <th>Vendor</th>
                                            <th>Item</th>
                                            <th>Expected Date</th>
                                            <th>Quantity</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {parsedOrders.slice(0, 5).map((order, index) => (
                                            <tr key={`${order.poNumber}-${index}`}>
                                                <td>{order.poNumber}</td>
                                                <td>{order.vendorName}</td>
                                                <td>{order.itemName}</td>
                                                <td>{order.expectedDeliveryDate}</td>
                                                <td>{order.orderedQuantity}</td>
                                                <td>{order.status}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {parsedOrders.length > 5 && (
                                <p>
                                    Showing the first 5 of {parsedOrders.length} orders.
                                </p>
                            )}

                            <button
                                type="button"
                                onClick={handleImportOrders}
                                disabled={
                                    validationErrors.length > 0 ||
                                    parsedOrders.length === 0 ||
                                    isUploading
                                }
                            >
                                {isUploading
                                    ? "Importing..."
                                    : `Import ${parsedOrders.length} Orders`}
                            </button>
                            {uploadMessage && (
                                <p className="upload-message">
                                    {uploadMessage}
                                </p>
                            )}
                            {skippedOrders.length > 0 && (
                                <div className="skipped-orders">
                                    <strong>
                                        Skipped orders:
                                    </strong>

                                    <ul>
                                        {skippedOrders.map(
                                            (order, index) => (
                                                <li
                                                    key={`${order.poNumber}-${order.lineNumber}-${index}`}
                                                >
                                                    Line {order.lineNumber} —{" "}
                                                    {order.poNumber || "Unknown PO"}:{" "}
                                                    {order.reason}
                                                </li>
                                            )
                                        )}
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}

BulkOrderUpload.propTypes = {
    onOrdersImported: PropTypes.func.isRequired,
};

export default BulkOrderUpload;