#Supply Chain Risk and Vendor Performance Tracker
## Author
Han Huang

##Project Description
The Supply Chain Risk and Vendor Performance Tracker is a full-stack web application for recording purchase order information, tracking supply chain risks, and reviewing vendor performance.
Users can record order information and track late deliveries, quantity shortages, quality issues, corrective actions, and unresolved order problems. They can also create vendor scorecards that combine automatically calculated purchase order performance data with manually entered supplier evaluation scores. Delivery and quality scores are calculated from purchase order records, while cost and commercial performance, service and responsiveness, and compliance and reliability are evaluated manually.

## User Personas

### Supply Chain Planner
Manages purchase orders across multiple vendors and products. Needs one place to review expected and actual delivery dates, received quantities, shortages, quality issues, corrective actions, and issue status.

### Sourcing Manager
Reviews supplier performance and compares vendors using purchase order performance data and supplier evaluation criteria. Needs visibility into the purchase orders that support each vendor’s performance score.

## User Stories
### Order Risk Tracking 
As a supply chain planner, I want to record, review, update, delete, and filter purchase order information. That will help me understand what happened and identify unresolved risks quickly.
### Vendor Performance Scorecard
As a sourcing manager, I want to create, review, update, delete, and filter vendor scorecards so that I can evaluate supplier performance and identify vendors that may need corrective action. I also want delivery and quality scores to be calculated from purchase order data and to review the purchase orders used as performance evidence.

## Authentication
I want to log in so I can view the application's order and vendor performance records

## Application Pages
### Login and Registration
Users can create an account, log in, stay logged in through a session, and log out.

### Orders
Users can:
Record purchase order information
Update and delete order records
Filter orders by vendor, risk level, and status
Review automatically calculated risk levels
Upload multiple purchase orders using a CSV file
Validate uploaded order data and identify duplicate PO numbers
View paginated order records

### Vendor Scorecards
Users can:
Create vendor scorecards
Update and delete scorecards
Enter Cost & Commercial, Service & Responsiveness, and Compliance & Reliability scores
Review Delivery and Quality scores automatically calculated from purchase order data
Review automatically calculated overall scores and performance ratings
Select an evaluation period such as the last 30, 90, or 180 days, or a custom date range
View the purchase order performance evidence used to calculate vendor scores
Filter vendor scorecards

## Vendor Scoring Model

Vendor performance is evaluated using five categories:

- Delivery: 30% — automatically calculated from purchase order delivery and quantity fulfillment data
- Quality: 30% — automatically calculated from purchase order quality performance
- Cost & Commercial: 20% — manually evaluated
- Service & Responsiveness: 10% — manually evaluated
- Compliance & Reliability: 10% — manually evaluated

Performance ratings are:

- 90–100: Excellent
- 80–89.9: Good
- 70–79.9: Fair
- Below 70: Needs Improvement

If sufficient purchase order data is not available to calculate Delivery or Quality, the overall score is shown as N/A.

## Changes Based on Usability Studies

Based on feedback from usability studies, the application was updated to improve data entry, supplier evaluation, and usability. Major changes include:

- Added CSV bulk upload for purchase orders
- Added validation and duplicate PO number handling
- Changed Delivery and Quality scores from manual entry to automatic calculations based on purchase order data
- Added evaluation periods for vendor performance
- Added purchase order performance evidence to vendor scorecards
- Simplified the vendor scorecard criteria by combining Service and Responsiveness and adding Compliance and Reliability
- Improved visual hierarchy, typography, and accessibility

## Technology Stack
React with Hooks
Node.js
Express
MongoDB Node.js Driver
Passport Local Authentication
HTML
CSS
Fetch API

### Design Screenshots

![Mockup](P3-mockup.png)


