"use client";

import DismissibleDetails from "./dismissible-details";

export const referenceHelpText =
  "Enter a payment or document identifier, such as an invoice number, receipt number, UPI transaction ID, bank UTR, cheque number, or internal voucher number.";

export default function ReferenceHelp() {
  return (
    <DismissibleDetails
      className="reference-help"
      summary={
        <span
          className="reference-help-icon"
          aria-label="About the reference field"
        >
          i
        </span>
      }
    >
      <span className="reference-help-popup" role="tooltip">
        {referenceHelpText}
      </span>
    </DismissibleDetails>
  );
}
