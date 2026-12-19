import React from "react";
import {
  ArrowUpRight,
  AudioLines,
  BatteryFull,
  Brain,
  ChevronRight,
  Compass,
  MapPin,
  Mic,
  Plus,
  Settings,
  Signal,
  Smartphone,
  Wifi,
} from "lucide-react";

export function Status() {
  return (
    <div className="status" dir="ltr" aria-hidden="true">
      <strong>9:41</strong>
      <i />
      <span>
        <Signal />
        <Wifi />
        <BatteryFull />
      </span>
    </div>
  );
}

export function Dhafra({ phase = "idle" }) {
  return (
    <span className="dhafra" data-phase={phase} aria-hidden="true">
      <svg viewBox="0 0 96 84" fill="none">
        <path
          fill="currentColor"
          d="M3 46C4 35 10 17 16 8C21 1 28 2 36 6C44 10 51 11 61 8C72 4 79 3 84 13C89 23 94 37 93 50C92 70 73 81 47 81C22 81 1 68 3 46Z"
        />
        <g className="gaze" fill="var(--eye)">
          <rect x="29" y="27" width="11.5" height="26" rx="5.75" />
          <rect x="54" y="27" width="11.5" height="26" rx="5.75" />
        </g>
      </svg>
    </span>
  );
}

function Preview({ t }) {
  return (
    <div className="sampleDevice" aria-hidden="true">
      <div className="sample">
        <Status />
        <div className="sampleHead">
          <b>HeyDhafra</b>
          <Compass />
          <Brain />
          <Settings />
        </div>
        <div className="sampleLocation">
          <MapPin />
          {t("Liwa, Al Dhafra", "ليوا، الظفرة")}
          <ChevronRight />
        </div>
        <div className="sampleLive">
          <Dhafra />
          {t("Talk to Dhafra", "تحدّث مع ظفرة")}
          <AudioLines />
        </div>
        <div className="sampleChat">
          <div className="sampleBubble">
            {t(
              "I bought dates in Liwa. Can you find the farm?",
              "اشتريت تموراً في ليوا. هل يمكنك العثور على المزرعة؟",
            )}
          </div>
          <div className="sampleReply">
            <Dhafra />
            <p>
              {t(
                "What do you remember about the pack?",
                "ماذا تتذكر عن العبوة؟",
              )}
            </p>
          </div>
          <div className="sampleBubble">
            {t("Freeze-dried Barhi, 25 g.", "برحي مجفف بالتجميد، ٢٥ غراماً.")}
          </div>
          <p>
            {t("That sounds like Ghanayem Farm.", "يبدو أنها مزرعة غنايم.")}
          </p>
          <div className="sampleCard">
            <img src="/figs.jpg" alt="" />
            <div>
              <b>{t("Ghanayem Farm", "مزرعة غنايم")}</b>
              <span>{t("Organic farm · Liwa", "مزرعة عضوية · ليوا")}</span>
              <strong>
                {t("Contact producer", "تواصل مع المنتج")} <ArrowUpRight />
              </strong>
            </div>
          </div>
        </div>
        <div className="sampleInput">
          <Plus />
          <span>
            {t("Message Dhafra", "راسل ظفرة")}
            <Mic />
          </span>
        </div>
        <div className="sampleTabs">
          <span>{t("History", "السجل")}</span>
          <b>{t("Guide", "الدليل")}</b>
          <span>{t("Saved", "المحفوظات")}</span>
        </div>
        <div className="homeLine" />
      </div>
    </div>
  );
}

export default function Landing({ t, ar, setAr }) {
  return (
    <div className="landing" id="top">
      <nav className="siteNav wrap">
        <a className="brand" href="#top" dir="ltr">
          <Dhafra />
          HeyDhafra
        </a>
        <div>
          <a className="howLink" href="#how">
            {t("How it works", "كيف يعمل")}
          </a>
          <button onClick={() => setAr(!ar)}>
            {ar ? "English" : "العربية"}
          </button>
          <a className="dark" href="/app/">
            {t("Try the app", "جرّب التطبيق")}
            <ArrowUpRight />
          </a>
        </div>
      </nav>
      <main className="wrap">
        <section className="hero">
          <div className="heroCopy">
            <h1>
              {t("Your AI guide", "دليلك الذكي")}
              <br />
              {t("to Al Dhafra.", "إلى الظفرة.")}
            </h1>
            <p>
              {t(
                "Remember the gift but forgot the seller? Tell Dhafra what you bought in Liwa. Find a likely match and get back in touch when you’re home.",
                "تتذكر الهدية ونسيت اسم البائع؟ أخبر ظفرة بما اشتريته في ليوا لتساعدك في العثور على البائع والتواصل معه بعد عودتك.",
              )}
            </p>
            <a className="dark launch" href="/app/">
              <Smartphone />
              {t("Try the app", "جرّب التطبيق")}
            </a>
            <small>
              <a className="watchDemo" href="/demo/">
                {t("Watch the demo · 2 min 5 sec", "شاهد العرض · دقيقتان و٥ ثوانٍ")}
              </a>
            </small>
          </div>
          <a
            className="stage"
            href="/app/"
            aria-label={t("Open the HeyDhafra app", "افتح تطبيق HeyDhafra")}
          >
            <Preview t={t} />
          </a>
        </section>
        <section id="how">
          <img
            src="/dates.jpg"
            alt={t(
              "An illustrative gift box of dates",
              "صورة توضيحية لعلبة تمر",
            )}
          />
          <div>
            <h2>
              {t(
                "Remember the dates, but not the name?",
                "تتذكر التمر ونسيت الاسم؟",
              )}
            </h2>
            <p>
              {t(
                "Tell Dhafra what you remember or share a photo of the packaging. She’ll ask about a detail that sets one producer apart from another.",
                "أخبر ظفرة بما تتذكره أو شارك صورة للعبوة. ستسألك عن تفصيل يساعدها في التمييز بين المنتجين.",
              )}
            </p>
            <p>
              {t(
                "Check the listing and save the item with its producer. Next time, open a WhatsApp draft that already names the gift.",
                "راجع النتيجة واحفظ المنتج مع بيانات البائع. في المرة القادمة، افتح مسودة واتساب تتضمن اسم الهدية.",
              )}
            </p>
            <a href="/app/">
              {t("Try it yourself", "جرّب بنفسك")} <ArrowUpRight />
            </a>
          </div>
        </section>
      </main>
      <footer className="wrap">
        <span>
          {t(
            "Explore Al Dhafra. Stay connected with HeyDhafra.",
            "استكشف الظفرة وابقَ على تواصل مع HeyDhafra.",
          )}
        </span>
        <a href="#top">{t("Back to top", "العودة للأعلى")}</a>
      </footer>
    </div>
  );
}
