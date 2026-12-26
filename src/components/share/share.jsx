import { useContext, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, Copy, Download, LoaderCircle, Share2 } from "lucide-react";
import { GlobalContext } from "../..";
import { saveProfile } from "../../lib/saveProfile";
import CardPreview from "./CardPreview";
import { ACCENTS, availableParts, cardNumbers, DEFAULT_CARD, GRADIENTS, gradientFill, SHAPES, THEMES } from "./cardCanvas";
import { profileUrl, useProfile } from "./useProfile";
import "../EditProfile/editProfile.css";
import "./share.css";

const suggestSlug = (name = "") => name.toLowerCase().normalize("NFKD").replace(/[^a-z\d]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30).replace(/-$/, "");

const readCard = (key) => {
  try {
    return { ...DEFAULT_CARD, ...JSON.parse(localStorage.getItem(key)) };
  } catch {
    return DEFAULT_CARD;
  }
};

const toBlob = (canvas) =>
  new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The image could not be created."))), "image/png");
  });

const Share = () => {
  const { userInfo, setUserInfo } = useContext(GlobalContext);
  const user = userInfo?.userData;
  const storageKey = `cfy-card:${user?._id}`;
  const { profile, error } = useProfile("me", user?._id);

  const [card, setCard] = useState(() => readCard(storageKey));
  const [slugDraft, setSlugDraft] = useState(null);
  const [linkStatus, setLinkStatus] = useState({ busy: false, error: "" });
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const canvas = useRef(null);

  const isPublic = Boolean(user?.publicProfile && user?.profileSlug);
  const savedSlug = user?.profileSlug || "";
  const slug = slugDraft ?? (savedSlug || suggestSlug(user?.name));
  const link = isPublic ? profileUrl(savedSlug) : "";

  const cardProfile = useMemo(() => profile && { ...profile, link: link.replace(/^https?:\/\//, "") }, [profile, link]);
  // The line defaults to the saved role until it is edited here.
  const options = useMemo(() => ({ ...card, line: card.line || profile?.role || profile?.bio || "" }), [card, profile]);

  const update = (change) => {
    const next = { ...card, ...change };
    setCard(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // The card still works, it just will not be remembered.
    }
  };

  const toggle = (id) => update({ hidden: card.hidden.includes(id) ? card.hidden.filter((item) => item !== id) : [...card.hidden, id] });

  const saveLink = async (details) => {
    setLinkStatus({ busy: true, error: "" });
    try {
      const updated = await saveProfile(details);
      setUserInfo((previous) => ({ ...previous, userData: { ...previous?.userData, ...updated } }));
      setSlugDraft(null);
      setLinkStatus({ busy: false, error: "" });
    } catch (failure) {
      setLinkStatus({ busy: false, error: failure.message });
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setLinkStatus({ busy: false, error: "Your browser blocked copying. Select the link and copy it." });
    }
  };

  const fileName = `codeforyou-${savedSlug || suggestSlug(user?.name) || "card"}-${card.shape}.png`;

  const exportCard = (action, done) => async () => {
    setMessage("");
    try {
      await action();
      setMessage(done);
    } catch (failure) {
      if (failure.name !== "AbortError") setMessage(failure.name === "NotAllowedError" ? "Your browser blocked that. Use Download instead." : failure.message);
    }
  };

  const download = exportCard(async () => {
    const url = URL.createObjectURL(await toBlob(canvas.current));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, "Downloaded.");

  // The blob is passed as a promise because Safari only allows copying straight from the click.
  const copyImage = exportCard(() => navigator.clipboard.write([new ClipboardItem({ "image/png": toBlob(canvas.current) })]), "Image copied.");

  const shareImage = exportCard(async () => {
    const file = new File([await toBlob(canvas.current)], fileName, { type: "image/png" });
    await navigator.share({ files: [file], ...(link && { text: link }) });
  }, "Shared.");

  const canShare = Boolean(navigator.canShare?.({ files: [new File([], "card.png", { type: "image/png" })] }));
  const canCopy = typeof ClipboardItem !== "undefined" && Boolean(navigator.clipboard?.write);

  if (error) return <div className="page-fallback" role="alert">{error}</div>;
  if (!cardProfile) return <div className="page-fallback">Loading your card…</div>;

  const numbers = cardNumbers(cardProfile);
  const parts = availableParts(cardProfile);

  return (
    <div className="share-page">
      <section className="link-panel">
        <div>
          <h1>Share your profile</h1>
          <p>{isPublic ? "Anyone with this link can see your profile." : "Your profile is private. Pick a link name and turn it on to share it."}</p>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            saveLink({ profileSlug: slug, publicProfile: true });
          }}
        >
          <label htmlFor="profile-slug">Link name</label>
          <div className="link-field">
            <span aria-hidden="true">/u/</span>
            <input
              id="profile-slug"
              value={slug}
              maxLength={30}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              aria-invalid={Boolean(linkStatus.error)}
              aria-describedby={linkStatus.error ? "slug-error" : undefined}
              onChange={(event) => setSlugDraft(event.target.value.toLowerCase().replace(/\s+/g, "-"))}
            />
            {isPublic && slug === savedSlug ? (
              <button type="button" className="btn btn-primary" onClick={copyLink}>
                {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}{copied ? "Copied" : "Copy link"}
              </button>
            ) : (
              <button type="submit" className="btn btn-primary" disabled={linkStatus.busy}>
                {linkStatus.busy ? <LoaderCircle size={18} className="notice-spin" aria-label="Saving" /> : isPublic ? "Save link" : "Make public"}
              </button>
            )}
          </div>
          {linkStatus.error && <p className="field-error" id="slug-error" role="alert">{linkStatus.error}</p>}
          {isPublic && (
            <div className="link-actions">
              <Link to={`/u/${savedSlug}`}>View public profile</Link>
              <button type="button" onClick={() => saveLink({ publicProfile: false })} disabled={linkStatus.busy}>Make private</button>
            </div>
          )}
        </form>
      </section>

      <section className="card-studio">
        <div className="card-stage">
          <CardPreview ref={canvas} profile={cardProfile} options={options} />
          <div className="card-actions">
            <button type="button" className="btn btn-primary" onClick={download}><Download size={18} aria-hidden="true" />Download</button>
            {canCopy && <button type="button" className="btn btn-secondary" onClick={copyImage}><Copy size={18} aria-hidden="true" />Copy image</button>}
            {canShare && <button type="button" className="btn btn-secondary" onClick={shareImage}><Share2 size={18} aria-hidden="true" />Share</button>}
            <span role="status">{message}</span>
          </div>
        </div>

        <div className="card-controls">
          <h2>Make a card</h2>

          <fieldset>
            <legend>Shape</legend>
            <div className="shape-options">
              {SHAPES.map((shape) => (
                <button key={shape.id} type="button" aria-pressed={card.shape === shape.id} onClick={() => update({ shape: shape.id })}>
                  {card.shape === shape.id && <motion.span className="shape-marker" layoutId="shape-marker" transition={{ type: "spring", stiffness: 480, damping: 36 }} />}
                  <i style={{ aspectRatio: `${shape.width} / ${shape.height}` }} aria-hidden="true" />
                  <strong>{shape.name}</strong>
                  <small>{shape.hint}</small>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Fill</legend>
            <div className="chip-options">
              <button type="button" aria-pressed={card.fill !== "gradient"} onClick={() => update({ fill: "solid" })}>Solid</button>
              <button type="button" aria-pressed={card.fill === "gradient"} onClick={() => update({ fill: "gradient", gradient: card.gradient || DEFAULT_CARD.gradient })}>Gradient</button>
            </div>
          </fieldset>

          {card.fill === "gradient" ? (
            <fieldset>
              <legend>Gradient</legend>
              <div className="theme-options">
                {GRADIENTS.map((item) => (
                  <button key={item.id} type="button" aria-label={item.name} title={item.name} aria-pressed={(card.gradient || DEFAULT_CARD.gradient) === item.id} style={{ background: gradientFill(item), color: item.accent || item.ink }} onClick={() => update({ fill: "gradient", gradient: item.id })}>
                    {(card.gradient || DEFAULT_CARD.gradient) === item.id && <Check size={20} aria-hidden="true" />}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : (
            <fieldset>
              <legend>Colour</legend>
              <div className="theme-options">
                {THEMES.map((theme) => (
                  <button key={theme.id} type="button" aria-label={theme.name} title={theme.name} aria-pressed={card.theme === theme.id} style={{ background: theme.bg, color: theme.accent || theme.ink }} onClick={() => update({ fill: "solid", theme: theme.id })}>
                    {card.theme === theme.id && <Check size={20} aria-hidden="true" />}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <div className="field">
            <label htmlFor="card-line">Line under your name</label>
            <input id="card-line" maxLength={60} value={card.line} placeholder={profile.role || profile.bio || "Backend developer, class of 2027"} onChange={(event) => update({ line: event.target.value })} />
          </div>

          <fieldset>
            <legend>Accent</legend>
            <div className="theme-options">
              {ACCENTS.map((color) => (
                <button key={color || "theme"} type="button" aria-label={color || "Match the card colour"} title={color || "Match the card colour"} aria-pressed={(card.accent || "") === color} style={{ background: color || "var(--bg-input)", color: "var(--ink)" }} onClick={() => update({ accent: color })}>
                  {(card.accent || "") === color && <Check size={20} aria-hidden="true" />}
                </button>
              ))}
            </div>
          </fieldset>

          {numbers.length > 1 && !card.hidden.includes("stats") && (
            <fieldset>
              <legend>Numbers</legend>
              <div className="chip-options">
                <button type="button" aria-pressed={card.numbers !== "row"} onClick={() => update({ numbers: "hero" })}>One big number</button>
                <button type="button" aria-pressed={card.numbers === "row"} onClick={() => update({ numbers: "row" })}>Equal row</button>
              </div>
            </fieldset>
          )}

          {numbers.length > 1 && !card.hidden.includes("stats") && card.numbers !== "row" && (
            <fieldset>
              <legend>Biggest number</legend>
              <div className="chip-options">
                {numbers.map((item) => (
                  <button key={item.id} type="button" aria-pressed={(numbers.some((number) => number.id === card.main) ? card.main : numbers[0].id) === item.id} onClick={() => update({ main: item.id })}>{item.label}</button>
                ))}
              </div>
            </fieldset>
          )}

          {!card.hidden.includes("activity") && cardProfile.calendar.length > 0 && (
            <fieldset>
              <legend>Activity</legend>
              <div className="chip-options">
                {[[13, "3 months"], [26, "6 months"], [52, "1 year"]].map(([weeks, label]) => (
                  <button key={weeks} type="button" aria-pressed={(card.weeks || 52) === weeks} onClick={() => update({ weeks })}>{label}</button>
                ))}
              </div>
            </fieldset>
          )}

          <fieldset>
            <legend>Details</legend>
            <div className="part-options">
              <label className="switch-row">
                <strong>Platform names</strong>
                <input type="checkbox" role="switch" checked={Boolean(card.platformNames)} onChange={() => update({ platformNames: !card.platformNames })} />
              </label>
              <label className="switch-row">
                <strong>Verified mark</strong>
                <input type="checkbox" role="switch" checked={card.showVerified !== false} onChange={() => update({ showVerified: card.showVerified === false })} />
              </label>
              <label className="switch-row">
                <strong>Sharp corners</strong>
                <input type="checkbox" role="switch" checked={card.corners === "sharp"} onChange={() => update({ corners: card.corners === "sharp" ? "soft" : "sharp" })} />
              </label>
            </div>
          </fieldset>

          {parts.length > 0 && (
            <fieldset>
              <legend>Show</legend>
              <div className="part-options">
                {parts.map((part) => (
                  <label className="switch-row" key={part.id}>
                    <strong>{part.label}</strong>
                    <input type="checkbox" role="switch" checked={!card.hidden.includes(part.id)} onChange={() => toggle(part.id)} />
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {(!profile.githubUsername || !profile.platforms.length || !profile.skills.length) && (
            <p className="card-more">
              Add more to your card:{" "}
              {[
                !profile.githubUsername && <Link key="github" to="/projects">connect GitHub</Link>,
                !profile.platforms.length && <Link key="platforms" to="/add-platform">add a platform</Link>,
                !profile.skills.length && <Link key="skills" to="/edit-profiles">list your skills</Link>,
              ].filter(Boolean).reduce((list, item, index) => (index ? [...list, ", ", item] : [item]), [])}
            </p>
          )}
        </div>
      </section>
    </div>
  );
};

export default Share;
