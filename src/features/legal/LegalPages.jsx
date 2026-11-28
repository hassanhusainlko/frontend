import { Link } from "react-router-dom";
import { SITE } from "../../config/site";

// NOTE: This is template policy text. Have it reviewed and adjusted to match
// your actual business terms before going live (Cashfree reviews these pages).

function LegalLayout({ title, icon, children }) {
  return (
    <div className="page-shell">
      <article className="card-royal legal-page">
        <h1 className="section-heading-gold mb-1">
          <i className={`fa-solid ${icon} me-2`} aria-hidden="true"></i>
          {title}
        </h1>
        <p className="text-royal-muted mb-4">Last updated: {SITE.policiesLastUpdated}</p>
        {children}
      </article>
    </div>
  );
}

const Mail = () => <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>;

export function PrivacyPolicy() {
  return (
    <LegalLayout title="Privacy Policy" icon="fa-user-shield">
      <p>
        {SITE.name} (&quot;we&quot;, &quot;us&quot;) respects your privacy. This policy explains what
        information we collect when you use our LaTeX typesetting and data analysis services and
        how we use it.
      </p>
      <h2>Information we collect</h2>
      <ul>
        <li>Account details: name, email address, and phone/WhatsApp number you provide.</li>
        <li>Order content: documents, datasets, and instructions you upload for your project.</li>
        <li>
          Payment information: payments are processed by our payment partner (Cashfree Payments).
          We do not store your card or bank details.
        </li>
        <li>Basic technical data such as browser type, used to keep the service secure.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To prepare quotes, deliver your project, and communicate about your order.</li>
        <li>To process payments and prevent fraud.</li>
        <li>To meet legal and accounting obligations.</li>
      </ul>
      <h2>Sharing</h2>
      <p>
        We do not sell your data. Files you upload are accessed only by the team working on your
        order. We share information with service providers (hosting, payments, email) only as
        needed to run the service.
      </p>
      <h2>Retention and your rights</h2>
      <p>
        We keep order files only as long as needed to complete your project and handle revisions.
        You may request access to, correction of, or deletion of your data by emailing <Mail />.
      </p>
    </LegalLayout>
  );
}

export function TermsAndConditions() {
  return (
    <LegalLayout title="Terms & Conditions" icon="fa-file-contract">
      <p>
        By creating an account or placing an order with {SITE.name}, you agree to these terms.
      </p>
      <h2>Services</h2>
      <p>
        We provide LaTeX typesetting and data analysis services based on the material and
        instructions you supply. Scope, price, and delivery time are set out in the quote for
        each order.
      </p>
      <h2>Your responsibilities</h2>
      <ul>
        <li>You must have the right to share any material you upload.</li>
        <li>You are responsible for the academic and factual content of your work.</li>
        <li>Keep your account credentials confidential.</li>
      </ul>
      <h2>Orders and payment</h2>
      <p>
        Work begins after the token payment is received. The final deliverable is released after
        the remaining balance is paid. Prices are shown in INR and include applicable taxes unless
        stated otherwise.
      </p>
      <h2>Revisions</h2>
      <p>
        Reasonable revisions within the original scope are included. Changes outside the agreed
        scope may be quoted separately.
      </p>
      <h2>Liability</h2>
      <p>
        Our total liability for any order is limited to the amount you paid for that order.
      </p>
      <h2>Contact</h2>
      <p>
        Questions about these terms: <Mail />.
      </p>
    </LegalLayout>
  );
}

export function RefundPolicy() {
  return (
    <LegalLayout title="Refund & Cancellation Policy" icon="fa-rotate-left">
      <h2>Cancellation</h2>
      <p>
        You may cancel an order at no charge before the token payment is made. After work has
        started, cancellation requests are reviewed case by case based on the work already
        completed.
      </p>
      <h2>Refunds</h2>
      <ul>
        <li>
          If we are unable to deliver your project, the full amount paid is refunded.
        </li>
        <li>
          If you cancel after work has started, the token payment may be retained to cover work
          completed.
        </li>
        <li>No refunds are issued after the final deliverable has been released.</li>
      </ul>
      <h2>Processing</h2>
      <p>
        Approved refunds are credited to the original payment method within 5–7 business days.
        To request a refund, email <Mail /> with your order number.
      </p>
      <h2>Delivery</h2>
      <p>
        All deliverables are digital and are made available for download from your dashboard.
        No physical goods are shipped.
      </p>
    </LegalLayout>
  );
}

export function ContactUs() {
  return (
    <LegalLayout title="Contact Us" icon="fa-envelope">
      <p>We usually reply within one business day.</p>
      <ul className="list-unstyled legal-contact">
        <li>
          <i className="fa-solid fa-envelope me-2" aria-hidden="true"></i>
          <Mail />
        </li>
        {SITE.phone && (
          <li>
            <i className="fa-solid fa-phone me-2" aria-hidden="true"></i>
            <a href={`tel:${SITE.phone.replace(/\s+/g, "")}`}>{SITE.phone}</a>
          </li>
        )}
        {SITE.address && (
          <li>
            <i className="fa-solid fa-location-dot me-2" aria-hidden="true"></i>
            {SITE.address}
          </li>
        )}
      </ul>
      <p className="mt-4">
        Have a project in mind? <Link to="/dashboard/quote-request">Request a quote</Link>.
      </p>
    </LegalLayout>
  );
}
