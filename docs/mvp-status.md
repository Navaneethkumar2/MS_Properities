# MVP implementation status

The sales operations MVP is implemented. The original portfolio and branch administration remain available at `/`. Sales, customer completion, reviews, expenses, reports, team management and activity are at `/operations`. Team login is `/team`; customer login is `/customer`.

## Implemented

- Five initial hierarchy levels, editable names/order, additional levels, reporting managers and unique member IDs.
- Password-based team login with email. Super Admin retains the configured username. Customers use email/password after their record is completed.
- Parent branch required when configuring team accounts. Agent inventory spans all ventures. Plot ownership is by venture; venture branch fields retained in storage for compatibility are no longer presented as plot ownership.
- Blocking captures customer name/mobile, listed-price snapshot, agent discount, final agreed price, payment amount/method/reference and proof.
- Indian 10-digit mobiles normalize to country code 91. Existing compatible customer mobiles are linked rather than duplicated. Ambiguous legacy duplicates require administrator resolution.
- Private JPEG, PNG or PDF proofs up to 5 MB. Proofs are stored in PostgreSQL and included in database backups.
- Initial and subsequent payments require review. Super Admin can review all payments; Branch Managers can review other users' submissions in their branch. Agents cannot review payments.
- Initial rejection releases the plot and preserves the rejected attempt. A new block needs a new uploaded proof. Subsequent rejection does not release a plot.
- Pending payments reserve the outstanding balance; only approved payments contribute to paid totals. This prevents concurrent overpayment submissions.
- Super Admin confirms a final sale after full approved payment. No automatic Sold transition.
- Agents can complete linked customers' access details. Once activated, customer password resets are limited to Super Admin or the customer's own password-change flow, avoiding takeover by another agent sharing a customer.
- Mandatory proof for expenses. Agent entries require one approval by Super Admin or their Branch Manager. Branch Manager and Super Admin expense entries count directly as approved.
- Day book includes all approval statuses and counts only approved income/expenses. Filters: dates, branch, member, venture and approval status. Venture filters show property income, not unrelated expenses.
- Excel and PDF downloads use the same report filters and access boundaries.
- In-app bell notifications, reviewer name/role/time history, team and administrator login/logout events and operations activity history.
- Blocking staff invalidates their sessions; access is checked on each request. Customer data and proofs are restricted to the appropriate account.

## Provisional business rules

- Agent decides discount; discount must leave a positive final price.
- Collections are assigned to the agent's parent branch at the time of the initial block. Later account/branch reassignment does not silently rewrite financial history.
- Either Super Admin or Branch Manager can review. Super Admin can directly handle their own administrative submissions; non-admin reviewers cannot review their own payment submissions.

## Still deferred or unresolved

- Commission calculations, hierarchy distribution, payouts and recipient confirmation.
- Automatic block expiry and the business distinction between blocked and booked status.
- Scheduled customer payment reminders: no installment due dates or reminder schedule has been agreed.
- Detailed configurable permissions and broader director/MD reporting access. New custom levels receive sales-member capabilities; the built-in Branch Manager level carries branch review responsibilities.
- Discount limits and final client confirmation of the provisional review/accounting rules.
- OTP, payment gateway integration and external notification channels are excluded from this MVP. Cancellations/refunds are out of scope.

## Validation

- 23 unit tests.
- Database integration checks: concurrent blocking, same-mobile identity, reviewer restrictions, one-time review, release/reblock, later-payment rejection, overpayment prevention, expense approval, audit and notifications.
- Action-handler integration checks: customer account activation, prevention of agent takeover of an activated account, proof-required expenses, automatic manager-expense approval, pending-payment sale denial, Super Admin-only sale completion, team creation/blocking and hierarchy management.
- HTTP checks: proof authentication and ownership, customer restrictions, report authorization/downloads, immediate denial for blocked staff.
- Browser check: agent login, actual proof upload/block, manager login/review, approved day-book amount and Excel/PDF download.
- Migration tested with legacy staff/customer/booking/payment fixtures, preserving password hashes and financial values.
- Production build and tests run on the target Linux server before release.

## Demo sequence

1. Sign in as Super Admin. Create a branch, venture and plots in the portfolio.
2. Open Sales & operations → Team & hierarchy. Create a Branch Manager and Agent with passwords and the same parent branch. Assign the manager as the agent's reporting manager.
3. Sign in at `/team` as Agent. Block an available plot using a customer name/mobile, discount, initial payment and proof.
4. Sign in as Branch Manager. Open Approvals, inspect the proof, approve it, and inspect the reviewer log and bell notifications.
5. Inspect Day book & reports. Download Excel/PDF.
6. Complete customer access from Customers, then use `/customer` to show plot/payment history and balances.
7. Submit further payments and an agent expense. Approve them with a reviewer. Show that pending/rejected entries stay visible but do not count in totals.
8. After full approved payment, Super Admin confirms the sale from the sales history card.

QA accounts and records were created only in isolated local test databases, not on the live server. Team and customer passwords are never written to this document.
