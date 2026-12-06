import howWeWorkImage from "../../assets/how_we_work.webp";
import { SITE } from "../../config/site";

const STEPS = [
  { icon: "fa-upload", title: "Place an order", desc: "Sign in and upload your document with the details: service type, page count and any special instructions." },
  { icon: "fa-magnifying-glass", title: "We review it", desc: "Our team checks your order, confirms the page count and service type, and sends you a quote." },
  { icon: "fa-handshake", title: "Pay the 30% token", desc: "Accept the quote and pay a 30% token amount so we can start work." },
  { icon: "fa-file-lines", title: "Review the first draft", desc: "We upload a first draft for you to review. Request changes or approve it to move forward." },
  { icon: "fa-file-circle-check", title: "Final document", desc: "After incorporating your feedback, we upload the final document for your review." },
  { icon: "fa-credit-card", title: "Pay the remaining 70%", desc: "Once you approve the final document, pay the remaining 70% of the total." },
  { icon: "fa-box-open", title: "Download", desc: "As soon as payment is verified, your final project is ready to download." },
];

const REFERRAL_RULES = [
  "When a new user registers with your referral code, you earn 10% of their first completed project.",
  "The referral bonus is credited only after the referred user's first project is completed.",
  "You can use up to 25% of your available referral bonus on a single project.",
  "The referral program can be changed or ended at any time without prior notice.",
];

export default function HowWeWork() {
  return (
    <section id="how-we-work" className="section-royal-alt">
      <div className="container">
        <header className="lp-head">
          <h2 className="lp-head-title">How we work</h2>
          <p>A simple, transparent 7-step process from order to delivery.</p>
        </header>

        <div className="row g-5 align-items-start mb-5">
          <div className="col-12 col-lg-7">
            <ol className="lp-steps">
              {STEPS.map(({ icon, title, desc }, idx) => (
                <li key={title} className="lp-step">
                  <span className="lp-step-icon" aria-hidden="true"><i className={`fa-solid ${icon}`}></i></span>
                  <div className="lp-step-body">
                    <h3><span className="lp-step-num" aria-hidden="true">{idx + 1}.</span>{title}</h3>
                    <p>{desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="col-12 col-lg-5">
            <img
              src={howWeWorkImage}
              width={600}
              height={417}
              loading="lazy"
              decoding="async"
              className="lp-img mb-4"
              alt="A team collaborating around a table with laptops and documents"
            />

            <div className="lp-card">
              <h3 className="lp-kicker">Referral program</h3>
              <p className="lp-text mb-3">Earn bonus credit by referring new users to {SITE.name}.</p>
              <ul className="lp-checks">
                {REFERRAL_RULES.map((rule) => (
                  <li key={rule}><i className="fa-solid fa-circle-check" aria-hidden="true"></i>{rule}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
