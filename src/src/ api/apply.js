/**
 * POST /api/apply
 *
 * Validates the application server-side and forwards it to Telegram.
 * Secrets (TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID) live only in Vercel
 * Environment Variables and are never exposed to the browser.
 */

export const config = {
  runtime: "nodejs",
};

/* ------------------------------------------------
   Validation helpers (must match frontend)
------------------------------------------------ */
const NRC_REGEX = /^\d{6}\/\d{2}\/\d{1}$/;
const PHONE_REGEX = /^\+260(96|76|95|75|97|77)\d{7}$/;

export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  try {
    const {
      fullName,
      nrc,
      phone,
      loanAmount,
      purpose,
      consent,
      botId,
    } = req.body || {};

    /* ---------- Server-side validation ---------- */
    if (
      !fullName ||
      typeof fullName !== "string" ||
      fullName.trim().length < 3
    ) {
      return res
        .status(400)
        .json({ error: "Full name is required (min 3 characters)." });
    }
    if (!nrc || !NRC_REGEX.test(nrc.trim())) {
      return res
        .status(400)
        .json({ error: "NRC must be in the format 123456/78/1." });
    }
    if (!phone || !PHONE_REGEX.test(phone.trim())) {
      return res.status(400).json({
        error: "Phone must be a valid Zambian number (+260 followed by 9 digits).",
      });
    }
    if (!loanAmount || isNaN(Number(loanAmount)) || Number(loanAmount) <= 0) {
      return res.status(400).json({ error: "Valid loan amount is required." });
    }
    if (!consent) {
      return res
        .status(400)
        .json({ error: "You must consent to the processing of your data." });
    }

    /* ---------- Server config check ---------- */
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) {
      console.error(
        "Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID environment variables."
      );
      return res.status(500).json({
        error: "Server is not configured to receive applications.",
      });
    }

    /* ---------- Build Telegram message ---------- */
    const message = [
      "📋 *New Loan Application*",
      "",
      `*Bot ID:* ${botId || "N/A"}`,
      `*Full Name:* ${fullName.trim()}`,
      `*NRC:* ${nrc.trim()}`,
      `*Phone:* ${phone.trim()}`,
      `*Loan Amount (ZMW):* ${Number(loanAmount).toFixed(2)}`,
      `*Purpose:* ${purpose ? purpose.trim() : "Not specified"}`,
      `*Consent:* ${consent ? "Yes" : "No"}`,
      `*Time:* ${new Date().toISOString()}`,
    ].join("\n");

    /* ---------- Send to Telegram ---------- */
    const tgUrl = `https://api.telegram.org/bot${token}/sendMessage`;

    const tgRes = await fetch(tgUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: "Markdown",
      }),
    });

    if (!tgRes.ok) {
      const errText = await tgRes.text();
      console.error("Telegram API error:", tgRes.status, errText);
      return res.status(502).json({
        error: "Could not forward your application. Please try again later.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Application received. We will contact you on the number provided if a lender needs more information.",
    });
  } catch (err) {
    console.error("Unexpected error in /api/apply:", err);
    return res.status(500).json({ error: "Unexpected server error." });
  }
}
