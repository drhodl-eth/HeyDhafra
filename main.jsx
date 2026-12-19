import { Actions, Compare } from "./Discovery";
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Plus,
  Bookmark,
  History,
  ArrowUpRight,
  ArrowUp,
  X,
  Trash2,
  Mic,
  Volume2,
  Square,
  Camera,
  Compass,
  Languages,
  LoaderCircle,
  MapPin,
  Settings,
  Brain,
  AudioLines,
  ChevronRight,
  ChevronLeft,
  SquarePen,
} from "lucide-react";
import Landing, { Status, Dhafra } from "./Landing";
import { useVoice } from "./useVoice";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/nunito/index.css";
import "@fontsource-variable/noto-sans-arabic/index.css";
import "./style.css";
import { entry } from "./catalog";
import { Explore, LocalImage } from "./Explore";
import souk from "./thumbnails/souk.webp?inline";
import { dubaiDay, tripNotes, contextFor, addNote } from "./journal";

function remember(key, initial) {
  const [value, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [value]);
  return [value, set];
}

async function compress(file) {
  if (!file || file.size > 16000000) throw Error();
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1050 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.78);
}

function App() {
  const [ar, setAr] = remember("hd.language", false);
  const [saved, setSaved] = remember("hd.saved", []);
  const [threads, setThreads] = remember("hd.threads", []);
  const [legacy, setLegacy] = remember("hd.preferences", "");
  const notes = tripNotes(threads, legacy, ar);
  const [products, setProducts] = remember("hd.products", {});
  function pick(id, product) {
    setProducts(old => {
      const list = old[id] || [];
      const next = !product ? [] : list.includes(product)
        ? list.filter(key => key !== product) : [...list, product];
      return {...old, [id]:next};
    });
    if (product) setSaved(old => old.includes(id) ? old : [id,...old]);
  }
  function toggleSaved(id) {
    if (saved.includes(id)) pick(id, "");
    setSaved((old) =>
      old.includes(id) ? old.filter((other) => other !== id) : [id, ...old],
    );
  }
  function forget(note) {
    if (note.id === "legacy") {
      setLegacy("");
      return;
    }
    setThreads((old) =>
      old.map((thread) =>
        thread.id === note.threadId
          ? {
              ...thread,
              notes: (thread.notes || []).filter((n) => n.id !== note.id),
            }
          : thread,
      ),
    );
  }
  const [active, setActive] = useState(() => history.state?.id || null);
  const [panel, setPanel] = useState("");
  const [guide, setGuide] = useState(location.pathname.startsWith("/app"));
  const [draft, setDraft] = useState("");
  const [photo, setPhoto] = useState("");
  const [access, setAccess] = useState({
    guideEnabled: false,
    voiceEnabled: false,
    checking: true,
  });
  useEffect(() => {
    if (!guide) return;
    const controller = new AbortController();
    fetch("/api/availability", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw Error("unavailable");
        return response.json();
      })
      .then(setAccess)
      .catch(() => {
        if (!controller.signal.aborted) {
          setAccess({ guideEnabled: false, voiceEnabled: false });
        }
      });
    return () => controller.abort();
  }, [guide]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loadingPhoto, setLoadingPhoto] = useState(false);
  const file = useRef(),
    input = useRef(),
    bottom = useRef(),
    request = useRef(),
    dialog = useRef();
  const t = (en, arabic) => (ar ? arabic : en);
  const messages =
    threads.find((thread) => thread.id === active)?.messages || [];
  const home = !guide && !active;
  useEffect(() => {
    if (home || !window.visualViewport) return;
    const viewport = window.visualViewport;
    const updateViewport = () => {
      document.documentElement.style.setProperty(
        "--app-height",
        viewport.height + "px",
      );
      document.documentElement.style.setProperty(
        "--app-top",
        viewport.offsetTop + "px",
      );
    };
    updateViewport();
    viewport.addEventListener("resize", updateViewport);
    viewport.addEventListener("scroll", updateViewport);
    return () => {
      viewport.removeEventListener("resize", updateViewport);
      viewport.removeEventListener("scroll", updateViewport);
    };
  }, [home]);
  const name = (item) => (ar ? item.ar : item.name);
  const voice = useVoice({
    ar,
    t,
    onDraft: (text) => {
      setDraft((old) => (old + " " + text).trim().slice(0, 800));
      input.current?.focus();
    },
    onTurn: (text) => send(text, false, true),
  });
  const listening = voice.phase === "listening";
  const voiceLabel = {
    permission: t("Connecting…", "جارٍ الاتصال…"),
    listening: t("Listening…", "أستمع…"),
    processing: t("Thinking…", "أفكر…"),
    loading: t("Preparing audio…", "جارٍ تحضير الصوت…"),
    playing: t("Speaking…", "أتحدث…"),
  }[voice.phase];
  function cancel() {
    request.current?.abort();
    request.current = null;
    voice.stop();
    voice.clear();
    setBusy(false);
    setError("");
    setPhoto("");
    setDraft("");
  }
  function navigate(id = null, app = true, push = true) {
    cancel();
    setActive(id);
    setGuide(app);
    setPanel("");
    if (push) history.pushState({ id }, "", app ? "/app/" : "/");
  }
  useEffect(() => {
    function pop(e) {
      navigate(
        e.state?.id || null,
        location.pathname.startsWith("/app"),
        false,
      );
    }
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  useEffect(() => {
    document.documentElement.dir = ar ? "rtl" : "ltr";
    document.documentElement.lang = ar ? "ar" : "en";
  }, [ar]);
  useEffect(() => {
    if (!dialog.current) return;
    if (panel) dialog.current.showModal();
    else dialog.current.close();
  }, [panel]);
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [active, messages.length, busy, error]);
  function update(id, list, note, day) {
    setThreads((old) => {
      const previous = old.find((thread) => thread.id === id);
      let savedNotes =
        previous?.notes ?? tripNotes(previous ? [previous] : [], "", ar);
      if (note)
        savedNotes = addNote(savedNotes, day, note, id, crypto.randomUUID());
      return [
        { id, messages: list.slice(-60), time: Date.now(), notes: savedNotes },
        ...old.filter((item) => item.id !== id),
      ].slice(0, 25);
    });
  }
  async function send(value, retry = false, liveTurn = false) {
    if (
      busy ||
      loadingPhoto ||
      (listening && !liveTurn) ||
      (!value.trim() && !photo && !retry)
    )
      return;
    if (!access.guideEnabled) return;
    if (!liveTurn) voice.stop();
    voice.clear();
    const id = active || crypto.randomUUID();
    if (!active) {
      setGuide(true);
      setActive(id);
      history.pushState({ id }, "", "/app/");
    }
    const list = retry
      ? messages
      : [
          ...messages,
          {
            text:
              value.trim() ||
              t(
                "What can you tell from this photo?",
                "ماذا تلاحظ في هذه الصورة؟",
              ),
            user: true,
            hasPhoto: !!photo,
          },
        ];
    const day = dubaiDay(Date.now());
    update(id, list);
    setDraft("");
    setBusy(true);
    setError("");
    const controller = new AbortController();
    request.current = controller;
    try {
      const response = await fetch("/api/guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          history: list.slice(-10).map(({ user, text }) => ({ user, text })),
          saved,
          journal: contextFor(notes),
          currentNote:
            notes.find((n) => n.day === day && n.threadId === id)?.text || "",
          ar,
          image: photo,
        }),
        signal: controller.signal,
      });
      if (!response.ok) throw Error(String(response.status));
      const result = await response.json();
      if (!controller.signal.aborted) {
        const { note, ...reply } = result;
        update(id, [...list, { ...reply, ar }], note, day);
        setPhoto("");
        return result.text;
      }
    } catch (e) {
      if (!controller.signal.aborted)
        setError(
          e.message === "429"
            ? t(
                "Request limit reached. Try again later.",
                "بلغت الحد المسموح. حاول لاحقاً.",
              )
            : t(
                "The guide is unavailable. Try again or explore the directory.",
                "الدليل غير متاح الآن. حاول مجدداً أو تصفح الأماكن.",
              ),
        );
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }
  function card(item, compact = false) {
    const marked = saved.includes(item.id);
    return (
      <article key={item.id} className={compact ? "result" : undefined}>
        <LocalImage image={item.image} />
        <section>
          <small>{ar ? item.typeAr : item.type}</small>
          <h3>{name(item)}</h3>
          {!compact && <p>{ar ? item.detailAr : item.detail}</p>}
          <Actions item={item} ar={ar} t={t} chosen={products[item.id] || []} pick={pick} saved={!compact} />
        </section>
        <button
          className="save"
          aria-label={
            marked ? t("Remove bookmark", "إلغاء الحفظ") : t("Save", "حفظ")
          }
          aria-pressed={marked}
          onClick={() => toggleSaved(item.id)}
        >
          <Bookmark fill={marked ? "currentColor" : "none"} />
        </button>
      </article>
    );
  }
  const menu = [
    ["directory", Compass, t("Explore Liwa", "استكشف ليوا")],
    ["saved", Bookmark, t("Saved", "المحفوظات")],
    ["history", History, t("History", "المحادثات")],
    ["memory", Brain, t("Trip journal", "يوميات الرحلة")],
    ["settings", Settings, t("Settings", "الإعدادات")],
  ];
  const openPanel = (id) => {
    voice.stop();
    voice.clear();
    setPanel(id);
  };
  if (home) return <Landing t={t} ar={ar} setAr={setAr} />;
  const composer = (
    <div className="inputArea">
      {photo && !busy && (
        <div className="preview">
          <img src={photo} alt={t("Attached photo", "صورة مرفقة")} />
          <button
            aria-label={t("Remove photo", "حذف الصورة")}
            onClick={() => {
              setPhoto("");
              setError("");
            }}
          >
            <X />
          </button>
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
      >
        <input
          ref={file}
          type="file"
          hidden
          accept="image/*"
          onChange={async (e) => {
            const f = e.target.files[0];
            e.target.value = "";
            if (!f) return;
            setLoadingPhoto(true);
            try {
              setPhoto(await compress(f));
              setError("");
            } catch {
              setError(
                t(
                  "Choose a JPG or PNG under 16 MB.",
                  "اختر صورة أصغر من ١٦ ميغابايت.",
                ),
              );
            } finally {
              setLoadingPhoto(false);
            }
          }}
        />
        <button
          className="attach"
          type="button"
          disabled={!access.guideEnabled || busy || voice.live}
          aria-label={t("Add a photo", "أضف صورة")}
          onClick={() => file.current.click()}
        >
          <Plus />
        </button>
        <input
          ref={input}
          type="text"
          dir="auto"
          disabled={!access.guideEnabled || voice.live}
          value={draft}
          maxLength={800}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={
            access.checking
              ? t("Connecting…", "جارٍ الاتصال…")
              : !access.guideEnabled
              ? t("AI is paused", "الذكاء الاصطناعي متوقف")
              : listening
                ? t("Listening…", "أستمع…")
                : t("Message Dhafra", "راسل ظفرة")
          }
          aria-label={t("Message Dhafra", "راسل ظفرة")}
        />
        {!draft.trim() && !photo && !busy && !loadingPhoto ? (
          <button
            disabled={
              !access.guideEnabled ||
              !access.voiceEnabled ||
              voice.live ||
              voice.phase === "processing"
            }
            className="dictate"
            type="button"
            onClick={() => voice.start("dictate")}
            aria-label={t("Voice input", "تحدث")}
          >
            {listening ? (
              <Square />
            ) : voice.phase === "processing" ? (
              <LoaderCircle className="spin" />
            ) : (
              <Mic />
            )}
          </button>
        ) : (
          <button
            className="send"
            type="submit"
            disabled={
              !access.guideEnabled ||
              busy ||
              listening ||
              loadingPhoto ||
              voice.live
            }
            aria-label={t("Send", "أرسل")}
          >
            {busy || loadingPhoto ? (
              <LoaderCircle className="spin" />
            ) : (
              <ArrowUp />
            )}
          </button>
        )}
      </form>
      {voice.error && (
        <div className="error" role="alert">
          {voice.error}
          <button onClick={voice.clear} aria-label={t("Dismiss", "إغلاق")}>
            <X />
          </button>
        </div>
      )}
      {error && (
        <div className="error" role="alert">
          {error}{" "}
          {messages.at(-1)?.user && (
            <button onClick={() => send("", true)}>
              {t("Retry", "أعد المحاولة")}
            </button>
          )}
          {messages.at(-1)?.user && (
            <button onClick={() => openPanel("directory")}>
              {t("Explore Liwa", "استكشف ليوا")}
            </button>
          )}
        </div>
      )}
    </div>
  );
  return (
    <div className="desk">
      <a className="back" href="/">
        <ChevronLeft />
        {t("Back to site", "الصفحة الرئيسية")}
      </a>
      <div className="device">
        <div className="screen">
          <Status />
          <header>
            <a href="/" dir="ltr">
              HeyDhafra
            </a>
            {menu
              .filter(([id]) =>
                ["directory", "memory", "settings"].includes(id),
              )
              .map(([id, Icon, title]) => (
                <button
                  key={id}
                  aria-label={title}
                  onClick={() => openPanel(id)}
                >
                  <Icon />
                </button>
              ))}
          </header>
          <button className="location" onClick={() => openPanel("directory")}>
            <MapPin />
            {t("Liwa, Al Dhafra", "ليوا، الظفرة")}
            <ChevronRight />
          </button>
          {!access.checking && !access.guideEnabled ? (
            <button className="voiceBar" onClick={() => openPanel("directory")}>
              <Compass />
              <span>{t("Browse the directory", "تصفح الدليل")}</span>
              <ChevronRight />
            </button>
          ) : (
          <button
            className={"voiceBar" + (voice.live ? " active" : "")}
            disabled={
              !access.voiceEnabled ||
              !access.guideEnabled ||
              (!voice.live &&
                (busy || loadingPhoto || !!photo || !!draft.trim()))
            }
            onClick={() => (voice.live ? voice.stop() : voice.start("live"))}
          >
            <Dhafra phase={voice.live ? voice.phase : "idle"} />
            <span>
              {voice.live
                ? voiceLabel
                : access.checking
                  ? t("Connecting…", "جارٍ الاتصال…")
                  : !access.voiceEnabled || !access.guideEnabled
                  ? t("Live session paused", "المحادثة الصوتية متوقفة")
                  : t("Talk to Dhafra", "تحدّث مع ظفرة")}
            </span>
            {voice.live ? (
              <>
                <small>{t("End", "إنهاء")}</small>
                <Square />
              </>
            ) : (
              <AudioLines />
            )}
          </button>
          )}
          <main className="chat">
            <div className="scroll">
              <div className="thread">
                {!messages.length ? (
                  <div className="welcome">
                    <div className="dhafraScene">
                      <img src={souk} alt="" />
                      <Dhafra phase={voice.phase || "hello"} />
                    </div>
                    <h2>{t("Hi, I’m Dhafra.", "أهلاً، أنا ظفرة.")}</h2>
                    <p>
                      {t(
                        "I’m your guide to Al Dhafra. What caught your eye in Liwa?",
                        "أنا دليلتك في الظفرة. ما الذي لفت انتباهك في ليوا؟",
                      )}
                    </p>
                    <p>
                      {t(
                        !access.checking && !access.guideEnabled
                          ? "The AI guide is paused. You can still compare local products, save them and contact a business."
                          : "If you’re trying to find a seller again, even a word from the label can help.",
                        !access.checking && !access.guideEnabled
                          ? "الدليل الذكي متوقف حالياً. يمكنك مقارنة المنتجات المحلية وحفظها والتواصل مع البائع."
                          : "إذا كنت تبحث عن بائع من رحلتك، فقد تكفينا كلمة واحدة من الملصق.",
                      )}
                    </p>
                  </div>
                ) : (
                  messages.map((m, i) => (
                    <div key={i} className={m.user ? "visitor" : "assistant"}>
                      {m.user ? (
                        <p dir="auto">
                          {m.hasPhoto && <Camera />} {m.text}
                        </p>
                      ) : (
                        <>
                          <div className="by">
                            <Dhafra
                              phase={
                                voice.spoken === m.text ? voice.phase : "idle"
                              }
                            />{" "}
                            {t("Dhafra", "ظفرة")}{" "}
                            {access.voiceEnabled && !voice.live && (
                              <button
                                aria-label={
                                  voice.spoken === m.text
                                    ? t("Stop playback", "أوقف الصوت")
                                    : t("Read aloud", "استمع")
                                }
                                onClick={() =>
                                  voice.start("read", m.text, m.ar ?? ar)
                                }
                              >
                                {voice.spoken === m.text ? (
                                  voice.phase === "loading" ? (
                                    <LoaderCircle className="spin" />
                                  ) : (
                                    <Square />
                                  )
                                ) : (
                                  <Volume2 />
                                )}
                              </button>
                            )}
                          </div>
                          <p dir="auto">{m.text}</p>
                          {m.compare && <Compare {...{ar,t,products,pick}} />}
                          {m.ids
                            ?.map(entry)
                            .filter(Boolean)
                            .map((item) => card(item, true))}
                          {!voice.live && i === messages.length - 1 && (
                            <div className="choices">
                              {m.choices?.map((choice, index) => (
                                <button
                                  key={index}
                                  onClick={() => send(choice)}
                                >
                                  {choice}
                                </button>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  ))
                )}
                {busy && (
                  <div role="status" className="by">
                    <Dhafra phase="processing" />
                    {t("Dhafra is thinking…", "ظفرة تفكّر…")}
                  </div>
                )}
                <div ref={bottom} />
              </div>
            </div>
            <footer>
              {composer}
              <div className="tabs">
                <button onClick={() => openPanel("history")}>
                  {t("History", "السجل")}
                </button>
                <button
                  className="selected"
                  onClick={() => input.current?.focus()}
                >
                  {t("Guide", "الدليل")}
                </button>
                <button onClick={() => openPanel("saved")}>
                  {t("Saved", "المحفوظات")}
                </button>
              </div>
            </footer>
          </main>
          <div className="homeLine" />
          <dialog
            ref={dialog}
            onCancel={() => setPanel("")}
            onClick={(e) => {
              if (e.target === dialog.current) setPanel("");
            }}
          >
            <div className="inside">
              <div className="top">
                <h2>{menu.find((x) => x[0] === panel)?.[2] || "HeyDhafra"}</h2>
                <button
                  aria-label={t("Close", "إغلاق")}
                  onClick={() => setPanel("")}
                >
                  <X />
                </button>
              </div>
              {panel === "settings" && (
                <div className="settings">
                  <button onClick={() => setAr(!ar)}>
                    <Languages />
                    {ar ? "English" : "العربية"}
                  </button>
                  <button onClick={() => navigate()}>
                    <SquarePen />
                    {t("New conversation", "محادثة جديدة")}
                  </button>
                  <button onClick={() => openPanel("memory")}>
                    <Brain />
                    {t("Trip journal", "يوميات الرحلة")}
                  </button>
                  <p>
                    {t(
                      "Chats and saves stay in this browser. Recent messages, trip notes, saved IDs and attached photos go to Anthropic. Fish Audio handles voice input and spoken answers. Photos and audio are left out of saved history.",
                      "تُحفظ محادثاتك محلياً. تُرسل الرسائل الحديثة وملاحظات الرحلة ومعرّفات المحفوظات والصور إلى Anthropic، ويتولى Fish Audio معالجة الصوت. لا تُحفظ الصور والصوت في السجل.",
                    )}
                  </p>
                  <a href="/">{t("Back to site", "الصفحة الرئيسية")}</a>
                </div>
              )}
              {panel === "directory" && (
                <Explore
                  ar={ar}
                  t={t}
                  saved={saved}
                  products={products} pick={pick}
                  toggle={toggleSaved}
                  enabled={access.guideEnabled && !busy && !draft && !photo}
                  ask={(name) => {
                    setPanel("");
                    setDraft(
                      ar ? "أخبرني عن " + name : "Tell me about " + name,
                    );
                    requestAnimationFrame(() => input.current?.focus());
                  }}
                />
              )}
              {panel === "saved" &&
                (saved.length ? (
                  saved
                    .map(entry)
                    .filter(Boolean)
                    .map((item) => card(item))
                ) : (
                  <p>
                    {t(
                      "Tap the bookmark on a place or producer to keep it here.",
                      "احفظ الأماكن والمنتجين باستخدام رمز الحفظ.",
                    )}
                  </p>
                ))}
              {panel === "history" && (
                <button className="primary" onClick={() => navigate()}>
                  <SquarePen />
                  {t("New conversation", "محادثة جديدة")}
                </button>
              )}
              {panel === "history" &&
                (threads.length ? (
                  threads.map((thread) => (
                    <div className="row" key={thread.id}>
                      <button onClick={() => navigate(thread.id)}>
                        {thread.messages[0].text}
                      </button>
                      <button
                        aria-label={t("Delete conversation", "حذف المحادثة")}
                        onClick={() => {
                          if (thread.id === active) navigate();
                          setThreads((old) =>
                            old.filter((x) => x.id !== thread.id),
                          );
                        }}
                      >
                        <Trash2 />
                      </button>
                    </div>
                  ))
                ) : (
                  <p>
                    {t(
                      "Your conversations will appear here.",
                      "ستظهر محادثاتك هنا.",
                    )}
                  </p>
                ))}
              {panel === "memory" && (
                <section className="journal">
                  <p>
                    {notes.length
                      ? t(
                          "Notes from your conversations, grouped by the day you shared them.",
                          "ملاحظات من محادثاتك حسب يوم مشاركتها.",
                        )
                      : t(
                          "Tell me where you went or what you liked. I’ll keep a short note here for your next trip.",
                          "أخبرني أين ذهبت وما أعجبك. سأدوّن ما تذكره هنا لرحلتك القادمة.",
                        )}
                  </p>
                  {notes.map((note, i) => (
                    <React.Fragment key={note.id}>
                      {note.day !== notes[i - 1]?.day && (
                        <h3>
                          {note.day
                            ? new Intl.DateTimeFormat(ar ? "ar-AE" : "en-GB", {
                                dateStyle: "long",
                                timeZone: "UTC",
                              }).format(new Date(note.day))
                            : t("Earlier preferences", "تفضيلات سابقة")}
                        </h3>
                      )}
                      <div className="noteRow">
                        <p dir="auto">{note.text}</p>
                        <button
                          aria-label={t(
                            "Forget this note",
                            "احذف هذه الملاحظة",
                          )}
                          onClick={() => forget(note)}
                        >
                          <Trash2 />
                        </button>
                      </div>
                    </React.Fragment>
                  ))}
                </section>
              )}
            </div>
          </dialog>
        </div>
      </div>
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
