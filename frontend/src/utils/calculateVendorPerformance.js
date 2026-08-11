function parseDate(dateValue) {
    if (!dateValue) {
        return null;
    }

    const date = new Date(`${dateValue}T00:00:00`);

    return Number.isNaN(date.getTime())
        ? null
        : date;
}

function roundScore(value) {
    return Math.round(value * 10) / 10;
}

export function calculateVendorPerformance(
    vendorName,
    orders,
    startDate,
    endDate,
) {
    const normalizedVendorName =
        vendorName?.trim().toLowerCase();

    const start = parseDate(startDate);
    const end = parseDate(endDate);
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    if (!normalizedVendorName || !start || !end) {
        return {
            deliveryScore: null,
            qualityScore: null,
            evaluatedOrderCount: 0,
        };
    }

    const vendorOrders = orders.filter((order) => {
        const orderVendorName =
            order.vendorName
                ?.trim()
                .toLowerCase();

        const expectedDate = parseDate(
            order.expectedDeliveryDate,
        );

        return (
            orderVendorName ===
            normalizedVendorName &&
            expectedDate &&
            expectedDate >= start &&
            expectedDate <= end
        );
    });

    // -------------------------
    // Delivery: On-Time Rate
    // -------------------------

    const deliveryEligibleOrders =
        vendorOrders.filter((order) => {
            const expectedDate = parseDate(
                order.expectedDeliveryDate,
            );

            const actualDate = parseDate(
                order.actualDeliveryDate,
            );

            // Delivered orders can be evaluated
            if (actualDate) {
                return true;
            }

            // Not delivered yet, but already past
            // the promised date = late
            return (
                expectedDate &&
                expectedDate < today
            );
        });

    const onTimeOrders =
        deliveryEligibleOrders.filter(
            (order) => {
                const expectedDate =
                    parseDate(
                        order.expectedDeliveryDate,
                    );

                const actualDate =
                    parseDate(
                        order.actualDeliveryDate,
                    );

                return (
                    actualDate &&
                    expectedDate &&
                    actualDate <= expectedDate
                );
            },
        );

    const onTimeRate =
        deliveryEligibleOrders.length > 0
            ? (onTimeOrders.length /
                deliveryEligibleOrders.length) *
            100
            : null;

    // -------------------------
    // Delivery: Fill Rate
    // -------------------------

    const quantityEligibleOrders =
        vendorOrders.filter((order) => {
            const orderedQuantity = Number(
                order.orderedQuantity,
            );

            const receivedQuantity = Number(
                order.receivedQuantity,
            );

            return (
                parseDate(
                    order.actualDeliveryDate,
                ) &&
                orderedQuantity > 0 &&
                Number.isFinite(
                    receivedQuantity,
                )
            );
        });

    const totalOrdered =
        quantityEligibleOrders.reduce(
            (sum, order) =>
                sum +
                Number(
                    order.orderedQuantity,
                ),
            0,
        );

    const totalReceived =
        quantityEligibleOrders.reduce(
            (sum, order) => {
                const ordered = Number(
                    order.orderedQuantity,
                );

                const received = Number(
                    order.receivedQuantity,
                );

                return (
                    sum +
                    Math.min(
                        received,
                        ordered,
                    )
                );
            },
            0,
        );

    const fillRate =
        totalOrdered > 0
            ? (totalReceived /
                totalOrdered) *
            100
            : null;

    // Delivery Score:
    // On-Time Rate 70%
    // Fill Rate 30%

    let deliveryScore = null;

    if (
        onTimeRate !== null &&
        fillRate !== null
    ) {
        deliveryScore = roundScore(
            onTimeRate * 0.7 +
            fillRate * 0.3,
        );
    } else if (onTimeRate !== null) {
        deliveryScore =
            roundScore(onTimeRate);
    }

    // -------------------------
    // Quality
    // -------------------------

    const deliveredOrders =
        vendorOrders.filter((order) =>
            parseDate(
                order.actualDeliveryDate,
            ),
        );

    const qualityIssueOrders =
        deliveredOrders.filter(
            (order) =>
                order.issueType
                    ?.trim()
                    .toLowerCase() ===
                "quality issue",
        );

    const qualityScore =
        deliveredOrders.length > 0
            ? roundScore(
                ((deliveredOrders.length -
                    qualityIssueOrders.length) /
                    deliveredOrders.length) *
                100,
            )
            : null;
    // -------------------------
    // PO Performance Evidence
    // -------------------------

    const orderEvidence = vendorOrders.map((order) => {
        const expectedDate = parseDate(
            order.expectedDeliveryDate,
        );

        const actualDate = parseDate(
            order.actualDeliveryDate,
        );

        const orderedQuantity = Number(
            order.orderedQuantity,
        );

        const receivedQuantity = Number(
            order.receivedQuantity,
        );

        let deliveryStatus = "Pending";

        if (actualDate && expectedDate) {
            deliveryStatus =
                actualDate <= expectedDate
                    ? "On Time"
                    : "Late";
        } else if (
            !actualDate &&
            expectedDate &&
            expectedDate < today
        ) {
            deliveryStatus = "Overdue";
        }

        let orderFillRate = null;

        if (
            actualDate &&
            orderedQuantity > 0 &&
            Number.isFinite(receivedQuantity)
        ) {
            orderFillRate = roundScore(
                (Math.min(
                    receivedQuantity,
                    orderedQuantity,
                ) /
                    orderedQuantity) *
                100,
            );
        }

        const hasQualityIssue =
            order.issueType
                ?.trim()
                .toLowerCase() ===
            "quality issue";

        let qualityStatus = "Pending";

        if (actualDate) {
            qualityStatus = hasQualityIssue
                ? "Quality Issue"
                : "No Quality Issue";
        }

        let impact = "Pending";

        const hasNegativeDelivery =
            deliveryStatus === "Late" ||
            deliveryStatus === "Overdue";

        const hasQuantityIssue =
            orderFillRate !== null &&
            orderFillRate < 100;

        if (
            hasNegativeDelivery ||
            hasQuantityIssue ||
            hasQualityIssue
        ) {
            impact = "Negative";
        } else if (
            actualDate &&
            deliveryStatus === "On Time" &&
            orderFillRate === 100 &&
            !hasQualityIssue
        ) {
            impact = "Positive";
        }

        return {
            id: order.id || order._id,
            poNumber: order.poNumber,
            itemName: order.itemName,

            expectedDeliveryDate:
                order.expectedDeliveryDate,

            actualDeliveryDate:
                order.actualDeliveryDate || "",

            orderedQuantity:
                order.orderedQuantity,

            receivedQuantity:
                order.receivedQuantity,

            deliveryStatus,
            fillRate: orderFillRate,
            qualityStatus,
            impact,
        };
    });
    return {
        deliveryScore,
        qualityScore,
        evaluatedOrderCount:
            vendorOrders.length,
        orderEvidence,
    };
}

export function calculateDynamicScorecard(
    scorecard,
    deliveryScore,
    qualityScore,
) {
    function parseScore(value) {
        if (
            value === "" ||
            value === null ||
            value === undefined
        ) {
            return null;
        }

        const number = Number(value);

        return Number.isFinite(number)
            ? number
            : null;
    }

    const costScore = parseScore(
        scorecard.costScore,
    );

    const serviceScore = parseScore(
        scorecard.serviceScore,
    );

    const complianceScore = parseScore(
        scorecard.complianceScore,
    );

    const hasAllScores =
        Number.isFinite(deliveryScore) &&
        Number.isFinite(qualityScore) &&
        Number.isFinite(costScore) &&
        Number.isFinite(serviceScore) &&
        Number.isFinite(
            complianceScore,
        );

    if (!hasAllScores) {
        return {
            overallScore: null,
            performanceRating:
                "Not Enough Data",
        };
    }

    // -------------------------
    // Overall Score
    // -------------------------
    //
    // Delivery                  30%
    // Quality                   30%
    // Cost & Commercial         20%
    // Service & Responsiveness  10%
    // Compliance & Reliability  10%

    const overallScore =
        deliveryScore * 0.3 +
        qualityScore * 0.3 +
        costScore * 0.2 +
        serviceScore * 0.1 +
        complianceScore * 0.1;

    const roundedOverall =
        roundScore(overallScore);

    // -------------------------
    // Performance Rating
    // -------------------------

    let performanceRating;

    if (roundedOverall >= 90) {
        performanceRating = "Excellent";
    } else if (roundedOverall >= 80) {
        performanceRating = "Good";
    } else if (roundedOverall >= 70) {
        performanceRating = "Fair";
    } else {
        performanceRating =
            "Needs Improvement";
    }

    return {
        overallScore: roundedOverall,
        performanceRating,
    };
}