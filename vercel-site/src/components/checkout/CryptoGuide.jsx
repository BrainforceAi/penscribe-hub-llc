import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

// To use a real screen recording instead of the drawn steps, upload an .mp4 to the app's media library and paste its URL
// here. Leave it empty to show the step-by-step pictures.
const GUIDE_VIDEO_URL = "";

const BLUE = "#2563eb";
const SKY = "#7dd3fc";

/* Each step has a small drawn picture. They are plain SVG, so they load at once on any phone. */

function Phone({ children }) {
  return (
    <g>
      <rect x="135" y="10" width="90" height="180" rx="16" fill="#0b1220" stroke={SKY} strokeWidth="2" />
      <rect x="141" y="22" width="78" height="156" rx="9" fill="#f8fafc" />
      {children}
    </g>
  );
}

function Caption({ x, y, lines, anchor = "start" }) {
  return (
    <text x={x} y={y} fill="#ffffff" fontSize="11" fontWeight="600" textAnchor={anchor}>
      {lines.map((line, i) => (
        <tspan key={line} x={x} dy={i === 0 ? 0 : 15}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

const SCENES = [
  // 1. Get a crypto app
  () => (
    <svg viewBox="0 0 360 200" className="h-full w-full" role="img" aria-label="A phone showing a grid of apps with one wallet app being downloaded">
      <Caption x="20" y="80" lines={["Wallet or", "exchange app"]} />
      <Caption x="340" y="80" lines={["Exodus, Trust Wallet,", "Binance, Coinbase"]} anchor="end" />
      <Phone>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={149 + (i % 3) * 24} y={36 + Math.floor(i / 3) * 30} width="18" height="18" rx="5" fill={i === 4 ? BLUE : "#cbd5e1"} />
        ))}
        <path d="M182 112 v14 m-6 -6 l6 6 l6 -6" stroke={BLUE} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="152" y="140" width="56" height="20" rx="10" fill={BLUE} />
        <text x="180" y="154" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">Install</text>
      </Phone>
    </svg>
  ),
  // 2. Buy some crypto
  () => (
    <svg viewBox="0 0 360 200" className="h-full w-full" role="img" aria-label="A phone screen with a Buy Bitcoin button">
      <Caption x="20" y="72" lines={["Pay with your", "card, bank or", "mobile money"]} />
      <rect x="22" y="125" width="58" height="36" rx="6" fill="#e2e8f0" />
      <rect x="22" y="133" width="58" height="7" fill="#64748b" />
      <Caption x="340" y="84" lines={["Buy a little more", "than your total,", "for the network fee"]} anchor="end" />
      <Phone>
        <text x="180" y="44" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="700">Buy Bitcoin</text>
        <rect x="151" y="56" width="58" height="30" rx="7" fill="#e2e8f0" />
        <text x="180" y="76" textAnchor="middle" fill="#0f172a" fontSize="14" fontWeight="700">$ 100</text>
        <circle cx="180" cy="108" r="11" fill="#f59e0b" />
        <text x="180" y="113" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="700">₿</text>
        <rect x="151" y="132" width="58" height="24" rx="12" fill={BLUE} />
        <text x="180" y="148" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Buy</text>
      </Phone>
    </svg>
  ),
  // 3. Press Pay with Crypto
  () => (
    <svg viewBox="0 0 360 200" className="h-full w-full" role="img" aria-label="The checkout page with the Pay with Crypto button highlighted">
      <rect x="50" y="22" width="260" height="156" rx="12" fill="#f8fafc" />
      <rect x="50" y="22" width="260" height="20" rx="12" fill="#e2e8f0" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={64 + i * 12} cy="32" r="3" fill={i === 0 ? "#f87171" : i === 1 ? "#fbbf24" : "#4ade80"} />
      ))}
      <text x="72" y="64" fill="#0f172a" fontSize="12" fontWeight="700">Choose how to pay</text>
      <rect x="72" y="76" width="216" height="26" rx="8" fill="#fff" stroke="#cbd5e1" />
      <text x="86" y="93" fill="#475569" fontSize="10">Debit / Credit Card</text>
      <rect x="72" y="110" width="216" height="30" rx="8" fill={BLUE}>
        <animate attributeName="opacity" values="1;0.7;1" dur="1.6s" repeatCount="indefinite" />
      </rect>
      <text x="180" y="129" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Pay with Crypto</text>
      <path d="M268 158 l-10 -22 l8 4 l6 -8 z" fill="#0f172a" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  ),
  // 4. Copy the address and the amount
  () => (
    <svg viewBox="0 0 360 200" className="h-full w-full" role="img" aria-label="A payment page with a QR code, a wallet address and an amount, each with a copy button">
      <rect x="30" y="18" width="300" height="164" rx="12" fill="#f8fafc" />
      <rect x="46" y="34" width="84" height="84" rx="6" fill="#fff" stroke="#cbd5e1" />
      {Array.from({ length: 49 }).map((_, i) => ((i * 7 + (i % 3)) % 5 < 2 ? <rect key={i} x={52 + (i % 7) * 10.5} y={40 + Math.floor(i / 7) * 10.5} width="8" height="8" fill="#0f172a" /> : null))}
      <text x="88" y="134" textAnchor="middle" fill="#64748b" fontSize="9">Or scan with your app</text>
      <text x="146" y="44" fill="#64748b" fontSize="9" fontWeight="600">AMOUNT</text>
      <rect x="146" y="50" width="152" height="26" rx="6" fill="#fff" stroke={BLUE} strokeWidth="1.5" />
      <text x="156" y="67" fill="#0f172a" fontSize="11" fontWeight="700">0.00213 BTC</text>
      <rect x="262" y="55" width="30" height="16" rx="5" fill={BLUE} />
      <text x="277" y="66" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="700">Copy</text>
      <text x="146" y="92" fill="#64748b" fontSize="9" fontWeight="600">ADDRESS</text>
      <rect x="146" y="98" width="152" height="26" rx="6" fill="#fff" stroke={BLUE} strokeWidth="1.5" />
      <text x="156" y="115" fill="#0f172a" fontSize="10">bc1q… (example)</text>
      <rect x="262" y="103" width="30" height="16" rx="5" fill={BLUE} />
      <text x="277" y="114" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="700">Copy</text>
      <text x="180" y="158" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="600">Copy both. Use the network shown.</text>
    </svg>
  ),
  // 5. Send the payment
  () => (
    <svg viewBox="0 0 360 200" className="h-full w-full" role="img" aria-label="A wallet app Send screen with an address and an amount filled in">
      <Caption x="20" y="80" lines={["Paste the address,", "type the exact", "amount, press Send"]} />
      <Caption x="340" y="84" lines={["Same coin.", "Same network."]} anchor="end" />
      <Phone>
        <text x="180" y="42" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="700">Send Bitcoin</text>
        <text x="150" y="60" fill="#64748b" fontSize="8">To</text>
        <rect x="149" y="64" width="62" height="20" rx="5" fill="#e2e8f0" />
        <text x="154" y="77" fill="#0f172a" fontSize="8">bc1q… (pasted)</text>
        <text x="150" y="98" fill="#64748b" fontSize="8">Amount</text>
        <rect x="149" y="102" width="62" height="20" rx="5" fill="#e2e8f0" />
        <text x="154" y="115" fill="#0f172a" fontSize="8">0.00213 BTC</text>
        <rect x="151" y="140" width="58" height="24" rx="12" fill={BLUE}>
          <animate attributeName="opacity" values="1;0.7;1" dur="1.6s" repeatCount="indefinite" />
        </rect>
        <text x="180" y="156" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Send</text>
      </Phone>
    </svg>
  ),
  // 6. Wait for confirmation
  () => (
    <svg viewBox="0 0 360 200" className="h-full w-full" role="img" aria-label="A green tick showing the payment is confirmed">
      <circle cx="180" cy="84" r="46" fill="#16a34a" />
      <path d="M158 84 l16 17 l30 -34" stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x="180" y="158" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="700">Payment confirmed</text>
      <text x="180" y="178" textAnchor="middle" fill="#bfdbfe" fontSize="10">Usually a few minutes. We email you.</text>
    </svg>
  ),
];

const STEPS = [
  {
    title: "Get a crypto app",
    body: "Install a wallet or exchange app you trust, for example Exodus, Trust Wallet, Binance or Coinbase. Create an account and finish the identity check if the app asks for it.",
  },
  {
    title: "Buy some crypto",
    body: "In the app, buy Bitcoin (BTC) or a stable coin such as USDT, using your bank card, bank transfer or mobile money, depending on what your country allows. Buy a little more than your order total, to cover the network fee.",
  },
  {
    title: "Press Pay with Crypto",
    body: "On our checkout, press Pay with Crypto. A secure payment page opens. Choose the coin you bought.",
  },
  {
    title: "Copy the address and the amount",
    body: "The page shows a wallet address and an exact amount. Copy both with the copy buttons, or scan the QR code with your app. Use the network the page names.",
  },
  {
    title: "Send the payment",
    body: "In your crypto app, press Send, paste the address, type the exact amount and confirm. Do not send a different coin or use a different network.",
  },
  {
    title: "Wait for confirmation",
    body: "It usually takes a few minutes. The page updates by itself and we email you when it is confirmed. Keep your Order ID.",
  },
];

const STEP_MS = 7000;

/**
 * How to pay with crypto, for people who have never done it. Shows a recorded video when GUIDE_VIDEO_URL is set,
 * otherwise six drawn steps that change by themselves. The pictures are illustrations, not screenshots of a real wallet
 * or of the NOWPayments page, so the wording on a visitor's own screen can differ a little.
 */
export function CryptoGuide() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  // Respect a device that asks for less motion: start paused, the visitor can press play.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing || GUIDE_VIDEO_URL) return undefined;
    const timer = setTimeout(() => setIndex((value) => (value + 1) % STEPS.length), STEP_MS);
    return () => clearTimeout(timer);
  }, [playing, index]);

  if (GUIDE_VIDEO_URL) {
    return (
      <div className="overflow-hidden rounded-xl border border-border bg-black">
        <video src={GUIDE_VIDEO_URL} controls playsInline preload="metadata" className="aspect-video w-full" />
      </div>
    );
  }

  const step = STEPS[index];
  const Scene = SCENES[index];
  const go = (next) => setIndex((next + STEPS.length) % STEPS.length);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <style>{`@keyframes guide-fill{from{width:0}to{width:100%}}`}</style>
      <div className="relative" style={{ backgroundColor: "#0B2545", backgroundImage: "linear-gradient(135deg, #0B2545, #13498f)" }}>
        <div className="mx-auto aspect-[9/5] w-full max-w-[520px] px-2 pb-3 pt-9">
          <Scene />
        </div>
        <span className="absolute left-4 top-3 rounded-full px-3 py-1 text-xs font-semibold text-white" style={{ background: "rgba(255,255,255,0.15)" }}>
          Step {index + 1} of {STEPS.length}
        </span>
        <div className="absolute inset-x-0 bottom-0 h-1" style={{ background: "rgba(255,255,255,0.15)" }}>
          {playing && <div key={index} className="h-full" style={{ background: SKY, animation: `guide-fill ${STEP_MS}ms linear forwards` }} />}
        </div>
      </div>

      <div className="p-5" aria-live="polite">
        <h4 className="text-base font-semibold text-foreground">{step.title}</h4>
        <p className="mt-2 min-h-[5.5rem] text-sm leading-relaxed text-muted-foreground">{step.body}</p>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => go(index - 1)} aria-label="Previous step" className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-foreground hover:border-accent hover:text-accent">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => setPlaying((value) => !value)} aria-label={playing ? "Pause the guide" : "Play the guide"} className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-white hover:bg-foreground">
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Next step" className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-foreground hover:border-accent hover:text-accent">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            {STEPS.map((item, i) => (
              <button key={item.title} type="button" onClick={() => setIndex(i)} aria-label={`Go to step ${i + 1}`} className="flex h-6 w-4 items-center justify-center">
                <span className={`h-2 w-2 rounded-full ${i === index ? "bg-accent" : "bg-border"}`} />
              </button>
            ))}
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          General help, not financial advice. The pictures are illustrations. A crypto payment cannot be reversed, so check the address and the amount before you send.
        </p>
      </div>
    </div>
  );
}
