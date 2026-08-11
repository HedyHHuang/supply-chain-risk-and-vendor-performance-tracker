import { useState } from "react";
import PropTypes from "prop-types";
import "./VendorScorecardForm.css";

function createEmptyFormData() {
    return {
        vendorName: "",
        costScore: "",
        serviceScore: "",
        complianceScore: "",
        comments: "",
        correctiveAction: "",
    };
}

function VendorScorecardForm({
    editingScorecard,
    orders,
    scorecardError,
    onAddScorecard,
    onUpdateScorecard,
    onCancelEdit,
}) {
    const [formData, setFormData] = useState(() => ({
        ...createEmptyFormData(),
        ...(editingScorecard ?? {}),
    }));

    const vendorNames = [
        ...new Set(
            orders
                .map((order) => order.vendorName?.trim())
                .filter(Boolean),
        ),
    ].sort((a, b) => a.localeCompare(b));

    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value,
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();

        try {
            if (editingScorecard) {
                await onUpdateScorecard(formData);
            } else {
                await onAddScorecard(formData);
            }

            setFormData(createEmptyFormData());
        } catch {
            // Keep form data when submission fails.
        }
    }

    function handleCancel() {
        setFormData(createEmptyFormData());
        onCancelEdit();
    }

    return (
        <form
            className="vendor-scorecard-form"
            onSubmit={handleSubmit}
        >
            <h2>
                {editingScorecard
                    ? "Edit Vendor Scorecard"
                    : "Add Vendor Scorecard"}
            </h2>

            <label htmlFor="scorecardVendorName">
                Vendor Name
            </label>

            <input
                id="scorecardVendorName"
                name="vendorName"
                list={
                    editingScorecard
                        ? undefined
                        : "vendor-options"
                }
                value={formData.vendorName}
                onChange={handleChange}
                placeholder="Search or enter a vendor"
                autoComplete="off"
                readOnly={Boolean(editingScorecard)}
                required
            />

            {!editingScorecard && (
                <datalist id="vendor-options">
                    {vendorNames.map((vendorName) => (
                        <option
                            key={vendorName}
                            value={vendorName}
                        />
                    ))}
                </datalist>
            )}

            {scorecardError && (
                <p className="scorecard-error">
                    {scorecardError}
                </p>
            )}

            <label>Delivery Score</label>

            <div className="auto-score-box">
                <span>AUTO</span>

                <div className="score-info">
                    <button
                        type="button"
                        className="score-info-button"
                        aria-label="About Delivery Score"
                    >
                        i
                    </button>

                    <div
                        className="score-tooltip"
                        role="tooltip"
                    >
                        Automatically calculated from
                        on-time delivery and quantity
                        fulfillment for the selected
                        evaluation period.
                    </div>
                </div>
            </div>

            <label>Quality Score</label>

            <div className="auto-score-box">
                <span>AUTO</span>

                <div className="score-info">
                    <button
                        type="button"
                        className="score-info-button"
                        aria-label="About Quality Score"
                    >
                        i
                    </button>

                    <div
                        className="score-tooltip"
                        role="tooltip"
                    >
                        Automatically calculated from
                        purchase order quality performance
                        for the selected evaluation period.
                    </div>
                </div>
            </div>

            <label htmlFor="costScore">
                Cost &amp; Commercial Score
            </label>

            <input
                id="costScore"
                name="costScore"
                type="number"
                min="0"
                max="100"
                value={formData.costScore}
                onChange={handleChange}
                required
            />

            <label htmlFor="serviceScore">
                Service &amp; Responsiveness Score
            </label>

            <input
                id="serviceScore"
                name="serviceScore"
                type="number"
                min="0"
                max="100"
                value={formData.serviceScore}
                onChange={handleChange}
                required
            />

            <label htmlFor="complianceScore">
                Compliance &amp; Reliability Score
            </label>

            <input
                id="complianceScore"
                name="complianceScore"
                type="number"
                min="0"
                max="100"
                value={formData.complianceScore}
                onChange={handleChange}
                required
            />

            <label htmlFor="comments">
                Comments
            </label>

            <textarea
                id="comments"
                name="comments"
                value={formData.comments}
                onChange={handleChange}
            />

            <label htmlFor="scorecardCorrectiveAction">
                Corrective Action
            </label>

            <textarea
                id="scorecardCorrectiveAction"
                name="correctiveAction"
                value={formData.correctiveAction}
                onChange={handleChange}
            />

            <button type="submit">
                {editingScorecard
                    ? "Update Scorecard"
                    : "Add Scorecard"}
            </button>

            {editingScorecard && (
                <button
                    type="button"
                    onClick={handleCancel}
                >
                    Cancel
                </button>
            )}
        </form>
    );
}

VendorScorecardForm.propTypes = {
    orders: PropTypes.arrayOf(
        PropTypes.shape({
            vendorName: PropTypes.string,
        }),
    ).isRequired,

    editingScorecard: PropTypes.shape({
        id: PropTypes.string.isRequired,
        vendorName: PropTypes.string.isRequired,

        costScore: PropTypes.oneOfType([
            PropTypes.string,
            PropTypes.number,
        ]),

        serviceScore: PropTypes.oneOfType([
            PropTypes.string,
            PropTypes.number,
        ]),

        complianceScore: PropTypes.oneOfType([
            PropTypes.string,
            PropTypes.number,
        ]),

        comments: PropTypes.string,
        correctiveAction: PropTypes.string,
    }),

    scorecardError: PropTypes.string.isRequired,

    onAddScorecard: PropTypes.func.isRequired,
    onUpdateScorecard: PropTypes.func.isRequired,
    onCancelEdit: PropTypes.func.isRequired,
};

VendorScorecardForm.defaultProps = {
    editingScorecard: null,
};

export default VendorScorecardForm;