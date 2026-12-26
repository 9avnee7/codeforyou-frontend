import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BriefcaseBusiness, Camera, Github, GraduationCap, Link2, Linkedin, LoaderCircle, MapPin, Twitter } from "lucide-react";
import { Link } from "react-router-dom";
import { GlobalContext } from "../..";
import { saveProfile } from "../../lib/saveProfile";
import { platformDetails } from "../platformApi/api";
import { TiltCard } from "../motion/interactions";
import SkillsInput, { MAX_SKILLS } from "./SkillsInput";
import "../Dashboard/Dashboard.css";
import "./editProfile.css";

const BIO_LIMIT = 60;

const linkFields = [
  { key: "githubURL", label: "GitHub", icon: Github, placeholder: "username or link", base: "https://github.com/" },
  { key: "linkedlnURL", label: "LinkedIn", icon: Linkedin, placeholder: "username or link", base: "https://www.linkedin.com/in/" },
  { key: "xURL", label: "X", icon: Twitter, placeholder: "username or link", base: "https://x.com/" },
  { key: "otherURL", label: "Website", icon: Link2, placeholder: "yoursite.com" },
];

const textKeys = ["name", "role", "userBio", "userLocation", "userEducation"];
const allKeys = [...textKeys, "graduationYear", "skills", "openToWork", ...linkFields.map((field) => field.key)];

const readSaved = (user) => ({
  ...Object.fromEntries(allKeys.map((key) => [key, user?.[key] || ""])),
  graduationYear: user?.graduationYear ? String(user.graduationYear) : "",
  skills: user?.skills || [],
  openToWork: Boolean(user?.openToWork),
});

const isSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Accepts a bare username, a domain or a full link. Returns null when it cannot be a link. */
const toLink = (raw, base) => {
  const value = raw.trim();
  if (!value) return "";
  if (!value.includes(".") && !value.includes("/")) {
    return base ? base + encodeURIComponent(value.replace(/^@/, "")) : null;
  }
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return url.hostname.includes(".") ? url.href : null;
  } catch {
    return null;
  }
};

const initials = (name) =>
  name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]?.toUpperCase() || "").join("") || "?";

const EditProfile = () => {
  const { userInfo, setUserInfo, setNotice } = useContext(GlobalContext);
  const user = userInfo?.userData;

  // Only edited fields live here, so a background session refresh never wipes typing.
  const [draft, setDraft] = useState({});
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const form = useRef(null);

  const saved = useMemo(() => readSaved(user), [user]);
  const values = { ...saved, ...draft };
  const changedKeys = allKeys.filter((key) => !isSame(values[key], saved[key]));
  const changeCount = changedKeys.length + (photo ? 1 : 0);

  useEffect(() => {
    if (!photo) {
      setPhotoPreview("");
      return undefined;
    }
    const url = URL.createObjectURL(photo);
    setPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const picture = photoPreview || user?.profilePic?.[0]?.profileURL || "";
  const connected = new Set((user?.platformDetails || []).map((item) => item.platformName));
  const pieces = [
    Boolean(picture),
    values.skills.length > 0,
    ...[...textKeys, "graduationYear", ...linkFields.map((field) => field.key)].map((key) => Boolean(values[key].trim())),
  ];
  const education = [values.userEducation.trim(), values.graduationYear.trim()].filter(Boolean).join(", ");
  const filled = pieces.filter(Boolean).length;

  const setField = (key, value) => {
    setDraft((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  };
  const update = (key) => (event) => setField(key, event.target.value);

  const choosePhoto = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrors((previous) => ({ ...previous, photo: "Choose an image file." }));
      return;
    }
    setErrors((previous) => ({ ...previous, photo: undefined }));
    setPhoto(file);
  };

  const discard = () => {
    setDraft({});
    setPhoto(null);
    setErrors({});
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!changeCount || loading) return;

    const payload = Object.fromEntries(textKeys.map((key) => [key, values[key].trim()]));
    const nextErrors = {};
    if (!payload.name) nextErrors.name = "Enter your name.";
    payload.skills = values.skills;
    payload.openToWork = values.openToWork;
    const year = values.graduationYear.trim();
    payload.graduationYear = year ? Number(year) : null;
    if (year && !(/^\d{4}$/.test(year) && payload.graduationYear >= 1950 && payload.graduationYear <= 2050)) nextErrors.graduationYear = "Enter a year, like 2027.";
    linkFields.forEach(({ key, base }) => {
      // Links that were not edited are sent back exactly as stored.
      const link = changedKeys.includes(key) ? toLink(values[key], base) : saved[key];
      if (link === null) nextErrors[key] = base ? "Enter a username or a full link." : "Enter a full link, like yoursite.com.";
      else payload[key] = link;
    });

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      form.current?.querySelector(`#edit-${Object.keys(nextErrors)[0]}`)?.focus();
      return;
    }

    setLoading(true);
    try {
      const updated = await saveProfile(payload, photo);
      setUserInfo((previous) => ({ ...previous, userData: { ...previous?.userData, ...updated } }));
      discard();
      setNotice({ status: "success", title: "Profile saved", message: "Your dashboard now shows the new details." });
    } catch (error) {
      console.error("Profile save failed:", error);
      setNotice({ status: "error", title: "Profile not saved", message: `${error.message} Your edits are still here.` });
    } finally {
      setLoading(false);
    }
  };

  const describe = (key) => (errors[key] ? { "aria-invalid": true, "aria-describedby": `error-${key}` } : {});
  const errorFor = (key) => errors[key] && <p className="field-error" id={`error-${key}`}>{errors[key]}</p>;

  return (
    <div className="profile-editor">
      <aside className="pass-column">
        <div className="lanyard" aria-hidden="true" />
        <TiltCard className="pass">
          <div className="pass-slot" aria-hidden="true" />
          <label
            className={`pass-photo ${dragging ? "is-dragging" : ""}`}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              choosePhoto(event.dataTransfer.files[0]);
            }}
          >
            {values.openToWork && <span className="pass-open">Open to work</span>}
            {picture ? <img src={picture} alt="" /> : <span className="pass-initials">{initials(values.name)}</span>}
            <span className="pass-photo-action"><Camera size={16} aria-hidden="true" />{dragging ? "Drop it here" : "Change photo"}</span>
            <input type="file" accept="image/*" aria-label="Profile photo" onChange={(event) => {
              choosePhoto(event.target.files[0]);
              event.target.value = "";
            }} />
          </label>
          {errorFor("photo")}

          <h1 className="pass-name">{values.name.trim() || "Your name"}</h1>
          <p className="pass-handle">@{user?.username}</p>
          {values.role.trim() && <p className="pass-role"><BriefcaseBusiness size={16} aria-hidden="true" />{values.role.trim()}</p>}
          <p className={`pass-bio ${values.userBio.trim() ? "" : "is-empty"}`}>{values.userBio.trim() || "Your bio shows up here."}</p>

          <ul className="pass-facts">
            <li className={values.userLocation.trim() ? "" : "is-empty"}><MapPin size={16} aria-hidden="true" />{values.userLocation.trim() || "Location"}</li>
            <li className={education ? "" : "is-empty"}><GraduationCap size={16} aria-hidden="true" />{education || "Education"}</li>
          </ul>

          {values.skills.length > 0 && <div className="pass-skills">{values.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>}

          <div className="pass-foot">
            <div className="pass-links" aria-hidden="true">
              {linkFields.map(({ key, icon: Icon }) => <Icon key={key} size={18} className={values[key].trim() ? "is-on" : ""} />)}
            </div>
            <div className="pass-platforms">
              {platformDetails.filter((platform) => connected.has(platform.platformName)).map((platform) => (
                <img key={platform.platformName} className="logo-tile" src={platform.logo} alt={platform.platformName} />
              ))}
              {!connected.size && <Link to="/add-platform">Add platforms</Link>}
            </div>
          </div>

          <div className="pass-progress">
            <div aria-hidden="true">
              {pieces.map((_, index) => <span key={index} className={index < filled ? "is-on" : ""} style={{ transitionDelay: `${index * 25}ms` }} />)}
            </div>
            <Link className="pass-share" to="/share">Share this profile</Link>
            <p>{filled === pieces.length ? "Profile complete" : `${filled} of ${pieces.length} filled in`}</p>
          </div>
        </TiltCard>
      </aside>

      <form className="profile-form" onSubmit={handleSave} ref={form} noValidate>
        <fieldset>
          <legend>About you</legend>
          <div className="field">
            <label htmlFor="edit-name">Name</label>
            <input id="edit-name" autoComplete="name" value={values.name} onChange={update("name")} {...describe("name")} />
            {errorFor("name")}
          </div>
          <div className="field">
            <label htmlFor="edit-role">Role</label>
            <input id="edit-role" maxLength={60} placeholder="Student, backend developer" value={values.role} onChange={update("role")} />
          </div>
          <div className="field">
            <div className="field-top">
              <label htmlFor="edit-userBio">Bio</label>
              <span className={values.userBio.length >= BIO_LIMIT ? "is-full" : ""}>{values.userBio.length}/{BIO_LIMIT}</span>
            </div>
            <textarea id="edit-userBio" rows={2} maxLength={BIO_LIMIT} value={values.userBio} onChange={update("userBio")} />
            <span className="bio-meter" aria-hidden="true"><i style={{ transform: `scaleX(${values.userBio.length / BIO_LIMIT})` }} /></span>
          </div>
          <div className="field">
            <label htmlFor="edit-userLocation">Location</label>
            <input id="edit-userLocation" value={values.userLocation} onChange={update("userLocation")} />
          </div>
          <div className="field-pair is-education">
            <div className="field">
              <label htmlFor="edit-userEducation">Education</label>
              <input id="edit-userEducation" value={values.userEducation} onChange={update("userEducation")} />
            </div>
            <div className="field">
              <label htmlFor="edit-graduationYear">Graduation year</label>
              <input id="edit-graduationYear" inputMode="numeric" maxLength={4} placeholder="2027" value={values.graduationYear} onChange={update("graduationYear")} {...describe("graduationYear")} />
              {errorFor("graduationYear")}
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend>Your work</legend>
          <div className="field">
            <div className="field-top">
              <label htmlFor="edit-skills">Skills</label>
              <span className={values.skills.length >= MAX_SKILLS ? "is-full" : ""}>{values.skills.length}/{MAX_SKILLS}</span>
            </div>
            <SkillsInput id="edit-skills" value={values.skills} onChange={(skills) => setField("skills", skills)} />
            <p className="field-hint">Press Enter or type a comma after each one.</p>
          </div>
          <label className="switch-row">
            <span><strong>Open to work</strong>Adds a badge to your pass.</span>
            <input type="checkbox" role="switch" checked={values.openToWork} onChange={(event) => setField("openToWork", event.target.checked)} />
          </label>
        </fieldset>

        <fieldset>
          <legend>Where to find you</legend>
          <div className="link-rows">
            {linkFields.map(({ key, label, icon: Icon, placeholder }) => (
              <div className="link-row" key={key}>
                <label htmlFor={`edit-${key}`}><Icon size={18} aria-hidden="true" />{label}</label>
                <input
                  id={`edit-${key}`}
                  value={values[key]}
                  placeholder={placeholder}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  onChange={update(key)}
                  {...describe(key)}
                />
                {errorFor(key)}
              </div>
            ))}
          </div>
        </fieldset>

        <AnimatePresence>
          {changeCount > 0 && (
            <motion.div
              className="save-bar"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
            >
              <span role="status">{changeCount} unsaved {changeCount === 1 ? "change" : "changes"}</span>
              <button type="button" className="btn btn-secondary" onClick={discard} disabled={loading}>Discard</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <><LoaderCircle size={16} className="notice-spin" />Saving…</> : "Save"}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </div>
  );
};

export default EditProfile;
