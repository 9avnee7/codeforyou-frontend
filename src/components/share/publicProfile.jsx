import { useContext, useEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import CalendarHeatmap from "react-calendar-heatmap";
import { subDays } from "date-fns";
import { ArrowUpRight, Github, GraduationCap, Link2, Linkedin, MapPin, Twitter } from "lucide-react";
import { GlobalContext } from "../..";
import { platformDetails } from "../platformApi/api";
import { CountUp } from "../motion/interactions";
import RepoCard from "../projects/RepoCard";
import { cardNumbers } from "./cardCanvas";
import { useProfile } from "./useProfile";
import "../Dashboard/Dashboard.css";
import "./share.css";

const linkTypes = [
  { key: "github", label: "GitHub", icon: Github },
  { key: "linkedin", label: "LinkedIn", icon: Linkedin },
  { key: "x", label: "X", icon: Twitter },
  { key: "website", label: "Website", icon: Link2 },
];

const heatClass = (value) => {
  if (!value?.count) return "color-empty";
  return `color-scale-${value.count <= 2 ? 1 : value.count <= 4 ? 2 : value.count <= 6 ? 3 : 4}`;
};

const PublicProfile = () => {
  const { slug } = useParams();
  const { loggedIn, userInfo } = useContext(GlobalContext);
  const { profile, error } = useProfile(encodeURIComponent(slug));
  const heatmap = useRef(null);
  const isOwner = loggedIn && userInfo?.userData?.profileSlug === slug.toLowerCase();

  useEffect(() => {
    if (!profile) return undefined;
    const previous = document.title;
    document.title = `${profile.name} on CodeForYou`;
    // On phones the year scrolls sideways; start at the recent end.
    if (heatmap.current) heatmap.current.scrollLeft = heatmap.current.scrollWidth;
    return () => {
      document.title = previous;
    };
  }, [profile]);

  if (error) {
    return (
      <div className="public-missing">
        <h1>Nothing to show here</h1>
        <p>{error}</p>
        <Link className="btn btn-primary" to="/">Go to CodeForYou</Link>
      </div>
    );
  }
  if (!profile) return <div className="page-fallback">Loading profile…</div>;

  const numbers = cardNumbers(profile);
  const pinned = profile.pinnedRepos.map((name) => profile.repos.find((repo) => repo.name === name)).filter(Boolean);
  const projects = pinned.length ? pinned : [...profile.repos].filter((repo) => !repo.isFork).sort((a, b) => b.stars - a.stars).slice(0, 3);
  const links = linkTypes.filter(({ key }) => /^https?:\/\//i.test(profile.links[key]));
  const today = new Date();

  return (
    <div className="public-profile">
      <header>
        {profile.photo ? <img src={profile.photo} alt="" /> : <span className="public-initial" aria-hidden="true">{profile.name.trim()[0]?.toUpperCase()}</span>}
        <div>
          <h1>{profile.name}</h1>
          {profile.role && <p className="public-role">{profile.role}{profile.openToWork && <span className="user-open">Open to work</span>}</p>}
          {!profile.role && profile.openToWork && <p className="public-role"><span className="user-open">Open to work</span></p>}
          {profile.bio && <p>{profile.bio}</p>}
          <ul className="public-facts">
            {profile.location && <li><MapPin size={16} aria-hidden="true" />{profile.location}</li>}
            {profile.education && <li><GraduationCap size={16} aria-hidden="true" />{profile.education}</li>}
            {links.map(({ key, label, icon: Icon }) => (
              <li key={key}><a href={profile.links[key]} target="_blank" rel="noopener noreferrer nofollow"><Icon size={16} aria-hidden="true" />{label}</a></li>
            ))}
          </ul>
        </div>
        {isOwner && <Link className="btn btn-secondary" to="/share">Edit sharing</Link>}
      </header>

      {numbers.length > 0 && (
        <dl className="public-numbers">
          {numbers.map((item) => <div key={item.id}><dt>{item.label}</dt><dd><CountUp value={item.value} /></dd></div>)}
        </dl>
      )}

      {profile.calendar.length > 0 && (
        <section>
          <h2>Last 12 months</h2>
          <div className="heatmap-scroll swipe-x" ref={heatmap} role="region" aria-label="Last 12 months of activity">
            <div><CalendarHeatmap startDate={subDays(today, 365)} endDate={today} values={profile.calendar} classForValue={heatClass} gutterSize={3} /></div>
          </div>
        </section>
      )}

      {profile.platforms.length > 0 && (
        <section>
          <h2>Platforms</h2>
          <ul className="public-platforms">
            {profile.platforms.map((platform) => {
              const details = platformDetails.find((item) => item.platformName === platform.name);
              return (
                <li key={platform.name}>
                  <a href={`${details?.link}${encodeURIComponent(platform.username)}`} target="_blank" rel="noopener noreferrer">
                    <img className="logo-tile" src={details?.logo} alt="" />
                    <span><strong>{platform.name}{platform.verified ? " · Verified" : ""}</strong>{platform.username}</span>
                    {platform.solved > 0 && <b>{platform.solved.toLocaleString()} solved</b>}
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {projects.length > 0 && (
        <section>
          <h2>Projects</h2>
          <ul className="repo-grid">{projects.map((repo) => <RepoCard key={repo.id} repo={repo} />)}</ul>
        </section>
      )}

      {profile.skills.length > 0 && (
        <section>
          <h2>Skills</h2>
          <div className="user-skills">{profile.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
        </section>
      )}

      {!loggedIn && (
        <aside className="public-join">
          <p>Put your own practice and projects on one page.</p>
          <Link className="btn btn-primary" to="/register">Create your profile</Link>
        </aside>
      )}
    </div>
  );
};

export default PublicProfile;
