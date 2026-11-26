import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronRight,
  Crown,
  Minus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  DownloadButton,
  FinalCTA,
  Logo,
  PageHeading,
  Reveal,
  SectionHeading,
} from "../components/Shared";
import { ProPlanCard } from "../components/ProPlanCard";
import { FAQ } from "../components/FAQ";

const comparisons = [
  { label: "Full 114-Surah streaming", free: true, pro: true },
  { label: "All featured reciters", free: true, pro: true },
  { label: "Hifz progress tracker", free: true, pro: true },
  { label: "Favourites", free: true, pro: true },
  { label: "Personal playlists", free: "Standard", pro: "Unlimited" },
  { label: "Offline Surah downloads", free: false, pro: true },
  { label: "Ad-free experience", free: false, pro: true },
];
const redeemSteps = [
  {
    title: "Open your Profile",
    description: "Open Tilawatify and tap Profile in the bottom navigation.",
  },
  {
    title: "Discover Tilawatify Pro",
    description:
      "Choose Tilawatify Pro from your profile to explore your membership.",
  },
  {
    title: "Redeem. Reconnect.",
    description:
      "Tap Redeem Code, enter your valid code, and confirm to unlock your Pro benefits.",
  },
];

function RedeemGuide() {
  const [step, setStep] = useState(0);
  return (
    <section className="redeem-section container" id="redeem">
      <div className="redeem-copy">
        <SectionHeading
          eyebrow="A LITTLE CODE. A LOT MORE POSSIBILITY."
          title={
            <>
              Your invitation
              <br />
              to <span className="gradient-text">something more.</span>
            </>
          }
          description="View the plan, hear the terms, or redeem a code — right here on this page, or securely inside the app."
        />
        <div className="redeem-steps">
          {redeemSteps.map((item, index) => (
            <button
              className={`redeem-step ${step === index ? "active" : ""}`}
              key={item.title}
              onClick={() => setStep(index)}
              aria-pressed={step === index}
            >
              <span>{step > index ? <Check size={17} /> : `0${index + 1}`}</span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
              <ChevronRight size={17} />
            </button>
          ))}
        </div>
        <p className="redeem-disclaimer">
          <ShieldCheck size={15} />
          Valid codes unlock Pro on this site and inside Tilawatify. We never
          ask for your card details on this website.
        </p>
      </div>
      <Reveal className="redeem-visual">
        <ProPlanCard />
      </Reveal>
    </section>
  );
}

export default function Pro() {
  return (
    <>
      <PageHeading
        eyebrow="INTRODUCING TILAWATIFY PRO"
        title={
          <>
            Tilawatify Pro.
            <br />
            <span className="gradient-text">A little more possibility.</span>
          </>
        }
        description="Your Quran journey, with more freedom. Take your recitations offline, make space for every playlist, and leave the distractions behind."
      >
        <a href="#comparison" className="text-link pro-intro-link">
          Find your experience
          <ArrowDown size={16} />
        </a>
      </PageHeading>
      <section className="comparison-section container" id="comparison">
        <Reveal className="comparison-table-wrap">
          <table className="comparison-table">
            <caption className="sr-only">
              Compare Tilawatify Free and Tilawatify Pro features
            </caption>
            <thead>
              <tr>
                <th scope="col">
                  <span className="eyebrow">YOUR JOURNEY, YOUR CHOICE</span>
                  <h2>Meaningful at every level.</h2>
                  <p>Begin for free. Go further with Pro.</p>
                </th>
                <th scope="col">
                  <Logo />
                  <strong>Tilawatify Free</strong>
                  <span>A beautiful beginning.</span>
                </th>
                <th scope="col" className="pro-column">
                  <Crown size={27} strokeWidth={1.3} />
                  <strong>
                    Tilawatify <em>Pro</em>
                  </strong>
                  <span>A little more freedom.</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {comparisons.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  <td>
                    {typeof row.free === "boolean" ? (
                      row.free ? (
                        <Check size={20} aria-label="Included" />
                      ) : (
                        <Minus
                          size={18}
                          aria-label="Not included"
                          className="not-included"
                        />
                      )
                    ) : (
                      row.free
                    )}
                  </td>
                  <td className="pro-column">
                    {typeof row.pro === "boolean" ? (
                      <Check size={20} aria-label="Included" />
                    ) : (
                      <span className="unlimited-label">
                        {row.pro}
                        <Sparkles size={12} />
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td />
                <td>
                  <DownloadButton compact>Download App</DownloadButton>
                </td>
                <td className="pro-column">
                  <a href="#redeem" className="button button-secondary">
                    Get Tilawatify Pro
                    <ArrowRight size={15} />
                  </a>
                </td>
              </tr>
            </tfoot>
          </table>
        </Reveal>
        <Reveal className="pro-promise">
          <ShieldCheck size={16} />
          <span>
            Redeem codes apply instantly — on this page or inside Tilawatify
            under Profile → Tilawatify Pro.
          </span>
        </Reveal>
      </section>
      <RedeemGuide />
      <FAQ
        items={[
          {
            question: "Do I need Pro to listen to the Quran?",
            answer:
              "No. Free listeners get all 114 Surahs, our featured Qaris, favourites, and Hifz progress tracking. Pro adds offline audio downloads, unlimited playlists, an ad-free experience, and manual seeking — jump or rewind whenever you like.",
          },
          {
            question: "How do I unlock Tilawatify Pro?",
            answer:
              "Tap View Pro Plan on this page to enter a valid redeem code — Pro unlocks on this device the moment a buyer-only code is applied. Or, in the Android app, open Profile → Tilawatify Pro → redeem code and confirm. Either way, codes are free and managed securely inside Tilawatify.",
          },
          {
            question: "Is there a redeem code for 10 percent off?",
            answer:
              "Yes — redeem code for 10 percent off with the code Tilawatify10. Apply it with the plan and your 500 per month becomes 450 per month, audio downloads included.",
          },
          {
            question: "Can I download Surahs without Pro?",
            answer:
              "Offline Surah audio downloads are a Pro feature. Free listeners can stream any of the 114 Surahs while connected to the internet.",
          },
        ]}
      />
      <FinalCTA />
    </>
  );
}
