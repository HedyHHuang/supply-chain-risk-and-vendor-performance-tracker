import { Fragment, useState } from "react";
import PropTypes from "prop-types";
import "./VendorScorecardList.css";

function VendorScorecardList({
    scorecards,
    evaluationPeriod,
    evaluationDates,
    customStartDate,
    customEndDate,
    onEvaluationPeriodChange,
    onCustomStartDateChange,
    onCustomEndDateChange,
    onEditScorecard,
    onDeleteScorecard,
}) {
    const [expandedScorecardId, setExpandedScorecardId] =
        useState(null);

    function handleToggleEvidence(scorecardId) {
        setExpandedScorecardId((currentId) =>
            currentId === scorecardId
                ? null
                : scorecardId,
        );
    }

    return (
        <section>
            <div className="section-header">
                <div>
                    <p className="section-label">
                        Supplier Evaluation
                    </p>

                    <h2>Vendor Scorecards</h2>
                </div>

            </div>

            <div className="scorecard-period-filter">
                <label htmlFor="scorecardEvaluationPeriod">
                    Evaluation Period
                </label>

                <select
                    id="scorecardEvaluationPeriod"
                    value={evaluationPeriod}
                    onChange={(event) =>
                        onEvaluationPeriodChange(
                            event.target.value,
                        )
                    }
                >
                    <option value="30">
                        Last 30 Days
                    </option>

                    <option value="90">
                        Last 90 Days
                    </option>

                    <option value="180">
                        Last 180 Days
                    </option>

                    <option value="custom">
                        Custom
                    </option>
                </select>

                {evaluationPeriod === "custom" ? (
                    <div className="scorecard-custom-dates">
                        <input
                            type="date"
                            value={customStartDate}
                            onChange={(event) =>
                                onCustomStartDateChange(
                                    event.target.value,
                                )
                            }
                        />

                        <span>to</span>

                        <input
                            type="date"
                            value={customEndDate}
                            onChange={(event) =>
                                onCustomEndDateChange(
                                    event.target.value,
                                )
                            }
                        />
                    </div>
                ) : (
                    <p className="scorecard-period-range">
                        {evaluationDates.startDate}
                        {" to "}
                        {evaluationDates.endDate}
                    </p>
                )}
            </div>

            {scorecards.length === 0 ? (
                <p className="empty-message">
                    No scorecards available.
                </p>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Vendor</th>
                                <th>Delivery</th>
                                <th>Quality</th>
                                <th>
                                    Cost &amp; Commercial
                                </th>
                                <th>
                                    Service &amp;
                                    Responsiveness
                                </th>
                                <th>
                                    Compliance &amp;
                                    Reliability
                                </th>
                                <th>Overall</th>
                                <th>Rating</th>
                                <th>Comments</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {scorecards.map((scorecard) => {
                                const scorecardId =
                                    scorecard.id ||
                                    scorecard._id;

                                const isExpanded =
                                    expandedScorecardId ===
                                    scorecardId;

                                const rating =
                                    scorecard.performanceRating ||
                                    "Not Enough Data";

                                const orderEvidence =
                                    scorecard.orderEvidence ||
                                    [];

                                return (
                                    <Fragment
                                        key={scorecardId}
                                    >
                                        <tr>
                                            <td>
                                                <strong>
                                                    {
                                                        scorecard.vendorName
                                                    }
                                                </strong>
                                            </td>

                                            <td>
                                                {
                                                    scorecard.deliveryScore
                                                }
                                            </td>

                                            <td>
                                                {
                                                    scorecard.qualityScore
                                                }
                                            </td>

                                            <td>
                                                {
                                                    scorecard.costScore
                                                }
                                            </td>

                                            <td>
                                                {
                                                    scorecard.serviceScore
                                                }
                                            </td>

                                            <td>
                                                {
                                                    scorecard.complianceScore
                                                }
                                            </td>

                                            <td>
                                                <strong>
                                                    {
                                                        scorecard.overallScore
                                                    }
                                                </strong>
                                            </td>

                                            <td>
                                                <span
                                                    className={`badge rating-${rating
                                                        .toLowerCase()
                                                        .replace(
                                                            /\s+/g,
                                                            "-",
                                                        )}`}
                                                >
                                                    {rating}
                                                </span>
                                            </td>

                                            <td>
                                                {scorecard.comments ||
                                                    "-"}
                                            </td>

                                            <td>
                                                <div className="table-actions">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleToggleEvidence(
                                                                scorecardId,
                                                            )
                                                        }
                                                    >
                                                        {isExpanded
                                                            ? "Hide PO Evidence"
                                                            : "View PO Evidence"}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onEditScorecard(
                                                                scorecard,
                                                            )
                                                        }
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="delete-button"
                                                        onClick={() =>
                                                            onDeleteScorecard(
                                                                scorecard.id,
                                                            )
                                                        }
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>

                                        {isExpanded && (
                                            <tr className="evidence-row">
                                                <td colSpan="10">
                                                    <div className="po-evidence">
                                                        <div className="po-evidence-header">
                                                            <div>
                                                                <strong>
                                                                    PO
                                                                    Performance
                                                                    Evidence
                                                                </strong>

                                                                <p>
                                                                    Purchase
                                                                    orders
                                                                    included
                                                                    in the
                                                                    selected
                                                                    evaluation
                                                                    period.
                                                                </p>
                                                            </div>

                                                            <span>
                                                                {
                                                                    orderEvidence.length
                                                                }{" "}
                                                                PO
                                                                {orderEvidence.length ===
                                                                    1
                                                                    ? ""
                                                                    : "s"}
                                                            </span>
                                                        </div>

                                                        {orderEvidence.length ===
                                                            0 ? (
                                                            <p className="empty-message">
                                                                No
                                                                purchase
                                                                order
                                                                data is
                                                                available
                                                                for this
                                                                vendor
                                                                during
                                                                the
                                                                selected
                                                                evaluation
                                                                period.
                                                            </p>
                                                        ) : (
                                                            <div className="evidence-table-container">
                                                                <table className="evidence-table">
                                                                    <thead>
                                                                        <tr>
                                                                            <th>
                                                                                PO
                                                                                Number
                                                                            </th>
                                                                            <th>
                                                                                Item
                                                                            </th>
                                                                            <th>
                                                                                Expected
                                                                            </th>
                                                                            <th>
                                                                                Actual
                                                                            </th>
                                                                            <th>
                                                                                Delivery
                                                                            </th>
                                                                            <th>
                                                                                Fill
                                                                                Rate
                                                                            </th>
                                                                            <th>
                                                                                Quality
                                                                            </th>
                                                                            <th>
                                                                                Impact
                                                                            </th>
                                                                        </tr>
                                                                    </thead>

                                                                    <tbody>
                                                                        {orderEvidence.map(
                                                                            (
                                                                                evidence,
                                                                            ) => (
                                                                                <tr
                                                                                    key={
                                                                                        evidence.id ||
                                                                                        evidence.poNumber
                                                                                    }
                                                                                >
                                                                                    <td>
                                                                                        <strong>
                                                                                            {
                                                                                                evidence.poNumber
                                                                                            }
                                                                                        </strong>
                                                                                    </td>

                                                                                    <td>
                                                                                        {evidence.itemName ||
                                                                                            "-"}
                                                                                    </td>

                                                                                    <td>
                                                                                        {evidence.expectedDeliveryDate ||
                                                                                            "-"}
                                                                                    </td>

                                                                                    <td>
                                                                                        {evidence.actualDeliveryDate ||
                                                                                            "-"}
                                                                                    </td>

                                                                                    <td>
                                                                                        {
                                                                                            evidence.deliveryStatus
                                                                                        }
                                                                                    </td>

                                                                                    <td>
                                                                                        {evidence.fillRate ===
                                                                                            null
                                                                                            ? "N/A"
                                                                                            : `${evidence.fillRate}%`}
                                                                                    </td>

                                                                                    <td>
                                                                                        {
                                                                                            evidence.qualityStatus
                                                                                        }
                                                                                    </td>

                                                                                    <td>
                                                                                        <span
                                                                                            className={`evidence-impact impact-${evidence.impact.toLowerCase()}`}
                                                                                        >
                                                                                            {
                                                                                                evidence.impact
                                                                                            }
                                                                                        </span>
                                                                                    </td>
                                                                                </tr>
                                                                            ),
                                                                        )}
                                                                    </tbody>
                                                                </table>
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </Fragment>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}

VendorScorecardList.propTypes = {
    scorecards: PropTypes.arrayOf(
        PropTypes.shape({
            id: PropTypes.string,
            _id: PropTypes.string,
            vendorName: PropTypes.string.isRequired,

            deliveryScore: PropTypes.oneOfType([
                PropTypes.number,
                PropTypes.string,
            ]),

            qualityScore: PropTypes.oneOfType([
                PropTypes.number,
                PropTypes.string,
            ]),

            costScore: PropTypes.oneOfType([
                PropTypes.number,
                PropTypes.string,
            ]),

            serviceScore: PropTypes.oneOfType([
                PropTypes.number,
                PropTypes.string,
            ]),

            complianceScore: PropTypes.oneOfType([
                PropTypes.number,
                PropTypes.string,
            ]),

            overallScore: PropTypes.oneOfType([
                PropTypes.number,
                PropTypes.string,
            ]),

            performanceRating: PropTypes.string,
            comments: PropTypes.string,

            orderEvidence: PropTypes.arrayOf(
                PropTypes.shape({
                    id: PropTypes.oneOfType([
                        PropTypes.string,
                        PropTypes.object,
                    ]),
                    poNumber: PropTypes.string,
                    itemName: PropTypes.string,
                    expectedDeliveryDate:
                        PropTypes.string,
                    actualDeliveryDate:
                        PropTypes.string,
                    deliveryStatus:
                        PropTypes.string,
                    fillRate: PropTypes.number,
                    qualityStatus:
                        PropTypes.string,
                    impact: PropTypes.string,
                }),
            ),
        }),
    ).isRequired,

    evaluationPeriod: PropTypes.string.isRequired,

    evaluationDates: PropTypes.shape({
        startDate: PropTypes.string.isRequired,
        endDate: PropTypes.string.isRequired,
    }).isRequired,

    customStartDate: PropTypes.string.isRequired,
    customEndDate: PropTypes.string.isRequired,

    onEvaluationPeriodChange:
        PropTypes.func.isRequired,
    onCustomStartDateChange:
        PropTypes.func.isRequired,
    onCustomEndDateChange:
        PropTypes.func.isRequired,

    onEditScorecard: PropTypes.func.isRequired,
    onDeleteScorecard: PropTypes.func.isRequired,
};

export default VendorScorecardList;