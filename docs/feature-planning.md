# Feature planning and client questions

Planning notes from the client requirements discussion. These are planning decisions, not implementation instructions.

## Agreed decisions

- Initial sales hierarchy: Managing Director (MD) → Director → Branch Manager → Sales Executive → Agent.
- MD and Managing Director are the same level. Branch Manager is part of the sales hierarchy.
- Admin can add and alter hierarchy levels. Levels are not blocked; individual users can be blocked.
- Detailed access permissions are deferred from the current planning discussion.
- Agents can sell plots from any branch.
- Commission rules are unresolved and deferred.
- Current proposed agent workflow is plot blocking with mandatory uploaded payment proof:
  - UPI: payment screenshot.
  - Cash: receipt or paper photo.
  - Online bank transfer: receipt or paper photo.
- Integrated online payment/payment gateway is not a current priority. Recording an online bank transfer with proof is still included.
- Booking rules, block expiry and proof approval have not been decided. Do not infer that uploaded proof automatically verifies payment.

## Questions to ask the client

1. What is the business distinction between blocking and booking a plot? Is blocking a temporary hold and booking a purchase commitment after an advance payment?
2. Should a plot block expire automatically? If yes, after how long, and what happens when it expires?

When the user asks for questions for the client meeting, include the questions above and note that commission rules also remain unresolved.

## Customer identity and later account completion

- A customer does not need a login account when an agent blocks a plot.
- At blocking, the agent records customer name and mobile number, payment amount and method, and required proof.
- The mobile number identifies the customer and links them to the blocked plot from the start.
- Later, the agent completes that same customer record with details such as email and password; do not create a separate customer and manually relink the plot.
- Preserve existing plot associations and payment proof when completing the account.
- Customer login method has not yet been explicitly confirmed; updating email/password does not alone settle whether login uses email or mobile.

## Branch income attribution — provisional decision

- For now, attribute a collection to the collecting agent's parent branch, even if the plot belongs to another branch.
- This is a provisional planning assumption, pending the client's confirmation of agent branch membership and cross-branch collection accounting.

## Additional questions to ask the client

3. When an agent from Branch A collects money for a plot belonging to Branch B, which branch should show the collection in its day book?
4. What are the other income sources for a branch, apart from customer plot payments?
5. Does every agent belong to a particular parent branch?

## Payment proof approval — provisional decision

- For now, both Super Admin and the collecting agent's Branch Manager may approve payment proof.
- Maintain an approval log identifying who approved each payment and when, linked to the payment and its proof. Preserve the approver's role at approval time.
- The final approver policy remains subject to client confirmation.
- Immediate plot blocking, pending-verification status, confirmed-income timing, and consequences of rejection were proposed but have not been explicitly confirmed; do not treat these as settled rules.

## Additional question to ask the client

6. Who should verify and approve payment proof: Super Admin, the collecting agent's Branch Manager, or either? Is one approval enough, or are both required? Current provisional approach allows either role to approve and records who approved it.

## Payment decision, plot release and notifications

- Payment proof review has approval or rejection outcomes.
- If rejected, release the plot so it becomes available again.
- To block it again, the agent must submit a new block request with fresh proof; do not reopen the rejected request for correction.
- Preserve the rejected request and proof as history alongside the new request, if any.
- A notification system must communicate events in this workflow, including a submission awaiting review and its approval or rejection. Notify the submitting agent of the decision and release on rejection.
- Notification channels (in-app, SMS, WhatsApp, email), exact recipients and delivery rules have not yet been decided.
- Rejection behavior is now decided and is not an open client question.

## Subsequent customer payments

- Record subsequent payments against the same customer and plot record.
- Each payment includes amount, payment method and fresh proof, and goes through approval.
- Only approved payments update the customer's paid total and remaining balance.
- Rejecting a subsequent payment does not release a plot with earlier approved payments; reject only that payment and retain the plot block.
- This is distinct from rejection of the initial blocking payment, which releases the plot and requires a new block with fresh proof.

## Final sale confirmation

- Only Super Admin confirms the final sale and marks the plot Sold.
- Full payment does not automatically change the plot status to Sold.
- Branch Managers may approve payments under the provisional approval policy, but cannot confirm the final sale.

## Explicitly out of scope

- Customer cancellation after approved payments and refund workflows are out of scope.
- Do not include cancellation/refund implementation or carry the cancellation/refund authorization question into the client question list.

## Notification channel decision

- Use in-app bell icon notifications only.
- SMS, WhatsApp and email notifications are out of the current scope.
- This supersedes the earlier unresolved notification-channel note. Exact event recipients remain to be finalized where not already specified.

## Expense entry and approval

- Agents can submit expenses, but their submissions require approval.
- Expenses entered by a Branch Manager do not require approval.
- Who approves agent expenses has not yet been confirmed; do not automatically apply the payment-proof approver policy to expenses.

## Agent expense approvers

- Either Super Admin or the submitting agent's Branch Manager can approve an agent expense; both approvals are not required.
- This resolves the earlier open question about expense approvers.

## Mandatory expense proof

- Every expense requires an uploaded proof, such as a bill, receipt or photo.
- This applies to both agent and Branch Manager entries.
- Agent entries still require one approval from either Super Admin or the agent's Branch Manager.
- Branch Manager entries require proof but no approval.

## Expense totals

- Only approved expenses count toward expense totals.
- Pending and rejected agent expenses are excluded from totals.
- Branch Manager entries require no approval and count directly as approved expenses, consistent with the agreed exemption.

## Branch day book

- Show collections and expenses for a selected day or date range.
- Include approved, pending and rejected entries, with their status clearly shown.
- Calculate income, expense and net totals from approved entries only; pending and rejected amounts do not affect those financial totals.
- Branch Manager expenses count directly under the agreed approval exemption.

## Report viewing and downloads

- Reports and the branch day book must be viewable on screen and downloadable as Excel and PDF.
- Downloads should reflect the selected filters and date range.
- Day book downloads retain approval statuses; financial totals include approved entries only, matching the on-screen rules.

## Additional question to ask the client

7. Who sets the customer's agreed plot price? Must agents use the listed price, or may they enter a negotiated price?

- Agent pricing authority remains undecided pending client clarification.

## Discounts — provisional decision

- Display the listed plot price, discount given and final agreed price separately.
- Final agreed price = listed plot price minus discount given.
- For now, the agent decides the discount; no separate discount approval is required under this provisional rule.
- Discount limits remain unresolved pending client confirmation.
- This supersedes the earlier note that agent pricing authority was entirely undecided.

## Revised client question 7 — discount policy

7. Who may give a discount, what maximum limit applies, and does it require approval? For now, the agent decides the discount and it is shown separately from the listed price.

This replaces the earlier listed-price versus negotiated-price question.

## MVP login method

- Login must be password-based for the MVP, including team and customer accounts.
- OTP login is not included in the MVP. This user decision supersedes the rough client document's OTP request.
- This settles the authentication method, but does not by itself select the login identifier (username, email or mobile) for each account type.

## Agreed minimum MVP role boundaries

- Agents cannot approve their own payment submissions. Approval remains with Super Admin or the agent's Branch Manager under the agreed provisional policy.
- Customers can access only their own records, linked plots and payments.
- These minimum boundaries are required even though detailed configurable permissions are deferred.

## Client clarification — branch income and plot ownership

- Branch income comes only from selling properties. Other branch income sources are not required.
- A plot belongs to a venture, not to a branch. Do not describe plots as belonging to a branch in the planned business model.
- This does not by itself settle whether ventures have a branch association; clarify that separately if needed. The existing schema currently allows a venture-to-branch association, and no code change has been made in this planning discussion.
- The provisional rule attributing collections to the selling agent's parent branch remains in place; the client has not yet explicitly confirmed agent branch membership or that accounting rule.
- Client question 4 (other branch income sources) is answered: property sales only.
- Replace client question 3, which incorrectly assumed a plot has a branch, with: Should property-sale collections be credited to the selling agent's parent branch? Current provisional rule: yes.

## Client confirmation — agent parent branch

- Every agent belongs to a particular parent branch. Client question 5 is answered.
- Agents can sell plots from any venture; a plot belongs to its venture, not a branch.
- Collections are attributed to the selling agent's parent branch under the previously agreed provisional accounting rule. Confirmation of branch membership alone does not constitute explicit client confirmation of collection attribution.

## Planned UI refinements

- Close the notification popup when the user clicks outside it. Keep it open for interactions inside the popup, retain bell-icon toggle behavior, and support closing it with the Escape key.
- Keep the left sidebar fitted to the viewport height. Its navigation area should scroll internally when content exceeds the available height, while the main page scroll remains independent and the account/sign-out area remains accessible.
- Add an outlined information icon beside the expense Reference field. On hover, focus, or activation, show: "Enter a payment or document identifier, such as an invoice number, receipt number, UPI transaction ID, bank UTR, cheque number, or internal voucher number."
- The information icon must be keyboard accessible and have an accessible label. The help popup should close on outside click and Escape. Keep the Reference field optional unless the business later makes it mandatory.
- Move the Sales and Operations feature navigation from the horizontal tab row into the left sidebar: Sales and plots, Customers, Approvals, Expenses, Day book and reports, Team and hierarchy, and Activity.
- Highlight the current feature in the sidebar. Show only features available to the signed-in role; for example, team members see My profile instead of Super Admin's Team and hierarchy controls where applicable.
- Use the same viewport-height sidebar and internal navigation scrolling planned above. On smaller screens, collapse the sidebar into an accessible navigation drawer rather than returning to a crowded horizontal tab strip.
