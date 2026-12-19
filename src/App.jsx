import { useEffect, useState } from "react";

/* ------------------------------------------------
   Zambia-specific validation
------------------------------------------------ */
const NRC_REGEX = /^\d{6}\/\d{2}\/\d{1}$/;
// MTN: 96/76 · Airtel: 97/77 · Zamtel: 95/75
const PHONE_REGEX = /^\+260(96|76|95|75|97|77)\d{7}$/;

const STEPS = ["Welcome", "Applicant", "Loan", "Review", "Done"];

export default function App() {
  const [step, setStep] = useState(0);
  const [botId, setBotId] = useState("");

  // Applicant state
  const [fullName, setFullName] = useState("");
  const [nrc, setNrc] = useState("");
  const [phone, setPhone] = useState("+260");
  const [purpose, setPurpose] = useState("");

  // Loan state
  const [loanAmount, setLoanAmount] = useState("");

  // Consent
  const [consent, setConsent] = useState(false);

  // UI feedback
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  /* Read ?botId=... from the URL */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setBotId(params.get("botId") || "");
  }, []);

  /* ------------------------------------------------
     Navigation guards
  ------------------------------------------------ */
  const validateApplicant = () => {
    const e = {};
    if (!fullName.trim() || fullName.trim().length < 3) {
      e.fullName = "Enter your full name (at least 3 characters).";
    }
    if (!NRC_REGEX.test(nrc.trim())) {
      e.nrc = "NRC must be in the format 123456/78/1.";
    }
    if (!PHONE_REGEX.test(phone.trim())) {
      e.phone =
        "Enter a valid Zambian mobile number, e.g. +260961234567.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateLoan = () => {
    const e = {};
    const num = Number(loanAmount);
    if (!loanAmount || isNaN(num) || num <= 0) {
      e.loanAmount = "Enter a valid loan amount greater than 0.";
    } else if (num > 50000) {
      e.loanAmount = "Maximum request in this demo is ZMW 50,000.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const goNext = () => {
    setSubmitError("");
    if (step === 1 && !validateApplicant()) return;
    if (step === 2 && !validateLoan()) return;
    setStep((s) => Math.min(s + 1, 4));
  };

  const goBack = () => {
    setErrors({});
    setSubmitError("");
    setStep((s) => Math.max(s - 1, 0));
  };

  /* ------------------------------------------------
     Submit to /api/apply (same-origin on Vercel)
  ------------------------------------------------ */
  const handleSubmit = async () => {
    if (!consent) {
      setSubmitError("Please tick the consent box before submitting.");
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          nrc: nrc.trim(),
          phone: phone.trim(),
          loanAmount: Number(loanAmount),
          purpose: purpose.trim(),
          consent: true,
          botId,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || "Submission failed. Please try again.");
      }

      setSuccessMsg(
        data.message ||
          "Application received. We will contact you on the number provided."
      );
      setStep(4);
    } catch (err) {
      setSubmitError(
        err.message ||
          "Network error. Please check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setStep(0);
    setFullName("");
    setNrc("");
    setPhone("+260");
    setPurpose("");
    setLoanAmount("");
    setConsent(false);
    setErrors({});
    setSubmitError("");
    setSuccessMsg("");
  };

  /* ------------------------------------------------
     Render
  ------------------------------------------------ */
  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="container header-inner">
          <div className="brand">
            <span className="brand-mark">M</span>
            <span className="brand-text">
              MoMo Loan <em>Zambia</em>
            </span>
          </div>
          <span className="badge">Independent service</span>
        </div>
      </header>

      {/* Stepper */}
      <nav className="stepper" aria-label="Application progress">
        <div className="container stepper-inner">
          {STEPS.map((label, i) => (
            <div
              key={label}
              className={`step ${i === step ? "active" : ""} ${
                i < step ? "done" : ""
              }`}
            >
              <span className="step-num">{i < step ? "✓" : i + 1}</span>
              <span className="step-label">{label}</span>
            </div>
          ))}
        </div>
      </nav>

      <main className="container main">
        {/* ---------- STEP 0: Welcome ---------- */}
        {step === 0 && (
          <section className="card">
            <h1>Welcome to your trusted loan service in Zambia</h1>
            <p className="lead">
              Your reliable partner for quick and affordable loans in Zambia.
              Get started in minutes — no stress, no hidden fees.
            </p>

            <div className="trust-row">
              <span className="pill">Trusted</span>
              <span className="pill">Transparent</span>
              <span className="pill">Fast</span>
            </div>

            <div className="notice">
              <strong>Important:</strong> This is an independent application
              portal. It is not an official MTN Zambia service and is not
              endorsed by MTN. We never ask for your MoMo PIN, OTP, password, or
              bank login details.
            </div>

            <button
              className="btn primary"
              onClick={() => setStep(1)}
              data-testid="apply-now"
            >
              Apply Now →
            </button>
          </section>
        )}

        {/* ---------- STEP 1: Applicant ---------- */}
        {step === 1 && (
          <section className="card">
            <h2>Applicant information</h2>
            <p className="muted">
              Enter the details exactly as they appear on your NRC and mobile
              number.
            </p>

            <div className="field">
              <label htmlFor="fullName">Full name</label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Chanda Mwale"
                autoComplete="name"
              />
              {errors.fullName && <p className="error">{errors.fullName}</p>}
            </div>

            <div className="field">
              <label htmlFor="nrc">NRC number</label>
              <input
                id="nrc"
                type="text"
                value={nrc}
                onChange={(e) => setNrc(e.target.value)}
                placeholder="123456/78/1"
                inputMode="numeric"
              />
              {errors.nrc && <p className="error">{errors.nrc}</p>}
            </div>

            <div className="field">
              <label htmlFor="phone">Mobile number (Zambia)</label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  let v = e.target.value;
                  if (!v.startsWith("+260")) {
                    v = "+260" + v.replace(/^\+?260?/, "");
                  }
                  setPhone(v);
                }}
                placeholder="+260961234567"
                autoComplete="tel"
              />
              <p className="hint">
                Format: +260 followed by 9 digits (MTN, Airtel or Zamtel).
              </p>
              {errors.phone && <p className="error">{errors.phone}</p>}
            </div>

            <div className="field">
              <label htmlFor="purpose">Loan purpose (optional)</label>
              <input
                id="purpose"
                type="text"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="e.g. School fees, business stock"
              />
            </div>

            <div className="actions">
              <button className="btn ghost" onClick={goBack}>
                ← Back
              </button>
              <button className="btn primary" onClick={goNext}>
                Continue →
              </button>
            </div>
          </section>
        )}

        {/* ---------- STEP 2: Loan ---------- */}
        {step === 2 && (
          <section className="card">
            <h2>Loan amount</h2>
            <p className="muted">
              Choose how much you would like to request. This is an application
              only — no approval is guaranteed.
            </p>

            <div className="amount-presets">
              {[500, 1000, 2500, 5000, 10000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  className={`preset ${
                    Number(loanAmount) === amt ? "selected" : ""
                  }`}
                  onClick={() => setLoanAmount(String(amt))}
                >
                  ZMW {amt.toLocaleString()}
                </button>
              ))}
            </div>

            <div className="field">
              <label htmlFor="loanAmount">Custom amount (ZMW)</label>
              <input
                id="loanAmount"
                type="number"
                min="1"
                max="50000"
                value={loanAmount}
                onChange={(e) => setLoanAmount(e.target.value)}
                placeholder="Enter amount"
              />
              {errors.loanAmount && (
                <p className="error">{errors.loanAmount}</p>
              )}
            </div>

            <div className="actions">
              <button className="btn ghost" onClick={goBack}>
                ← Back
              </button>
              <button className="btn primary" onClick={goNext}>
                Review →
              </button>
            </div>
          </section>
        )}

        {/* ---------- STEP 3: Review ---------- */}
        {step === 3 && (
          <section className="card">
            <h2>Review your application</h2>
            <p className="muted">
              Please check everything is correct before submitting.
            </p>

            <dl className="review">
              <div>
                <dt>Full name</dt>
                <dd>{fullName}</dd>
              </div>
              <div>
                <dt>NRC</dt>
                <dd>{nrc}</dd>
              </div>
              <div>
                <dt>Mobile</dt>
                <dd>{phone}</dd>
              </div>
              <div>
                <dt>Loan amount</dt>
                <dd>ZMW {Number(loanAmount).toLocaleString()}</dd>
              </div>
              <div>
                <dt>Purpose</dt>
                <dd>{purpose || "Not specified"}</dd>
              </div>
            </dl>

            <label className="consent">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>
                I consent to my information being processed for the purpose of
                this loan application. I understand this is an independent
                service, not an MTN Zambia product. I confirm I have not been
                asked for my MoMo PIN, OTP, or password.
              </span>
            </label>

            {submitError && <p className="error">{submitError}</p>}

            <div className="actions">
              <button
                className="btn ghost"
                onClick={goBack}
                disabled={submitting}
              >
                ← Back
              </button>
              <button
                className="btn primary"
                onClick={handleSubmit}
                disabled={submitting || !consent}
              >
                {submitting ? "Submitting…" : "Submit application"}
              </button>
            </div>
          </section>
        )}

        {/* ---------- STEP 4: Done ---------- */}
        {step === 4 && (
          <section className="card success">
            <div className="success-icon">✓</div>
            <h2>Application received</h2>
            <p className="lead">
              {successMsg ||
                "Thank you. Your application has been submitted successfully."}
            </p>
            <p className="muted">
              We will contact you on <strong>{phone}</strong> if a lender needs
              more information. Submitting an application does not guarantee
              approval.
            </p>
            <button className="btn primary" onClick={resetForm}>
              Start a new application
            </button>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container footer-inner">
          <p>
            <strong>Independent loan application portal.</strong> Not affiliated
            with, endorsed by, or operated by MTN Group or MTN Zambia Limited.
            MTN MoMo is a trademark of MTN Group.
          </p>
          <p className="fine">
            We never request mobile money PINs, OTPs, passwords, or bank login
            credentials. Loan products are provided by licensed third-party
            lenders. Applications are subject to eligibility and approval.
          </p>
          {botId && <p className="fine">Reference: {botId}</p>}
        </div>
      </footer>
    </div>
  );
}
