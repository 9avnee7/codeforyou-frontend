import { useContext, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { GlobalContext } from "../../../index";
import { platformDetails } from "../../platformApi/api";
import Avatar from "react-avatar";
import { ArrowRight, Github, GraduationCap, Linkedin, Mail, MapPin, Menu, Pencil, RefreshCw, Share2, Twitter } from "lucide-react";
import { cssToken, useThemeName } from "../../../lib/theme";
import "./leftPane.css";

const MaximizedSidebar = () => {
  const {
    selectedPlatform,
    setSelectedPlatform,
    handleSideBar,
    handlePlatformSelection,
    setPlatformNameToDisplay,
    fetchDataFromDB,
    platformDetailsofUser,
    setPlatformDetailsofUser,
    postDataToDB,
    userInfo,
  } = useContext(GlobalContext);

  useThemeName();
  const fetchedData = userInfo?.userData || {};
  const fetchedprofilePic = fetchedData.profilePic?.[0]?.profileURL || "";
  const fullname = fetchedData?.name || "";
  const username = fetchedData?.username || "";
  const bio = fetchedData?.userBio || "";
  const education = [fetchedData?.userEducation, fetchedData?.graduationYear].filter(Boolean).join(", ");
  const role = fetchedData?.role || "";
  const skills = fetchedData?.skills || [];
  const userLocation = fetchedData?.userLocation || "";
  const linkedlnURL = fetchedData?.linkedlnURL || "";
  const githubURL = fetchedData?.githubURL || "";
  const otherURL = fetchedData?.otherURL || "";
  const xURL = fetchedData.xURL || "";

  const buttonRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (location.pathname === "/dashboard") buttonRef.current?.click();
  }, [location]);

  useEffect(() => {
    const details = userInfo?.userData?.platformDetails?.map((dt) => {
      const platformData = platformDetails.find((data) => data.platformName === dt.platformName);
      return { ...dt, platformLogo: platformData?.logo };
    });
    setPlatformDetailsofUser(details || []);
  }, [userInfo, setPlatformDetailsofUser]);

  return (
    <aside className="leftProfilePane">
      <button className="sidebar-toggle" onClick={handleSideBar} aria-label="Collapse sidebar">
        <Menu size={18} />
      </button>

      <div className="profileSummary">
        {fetchedprofilePic ? (
          <img src={fetchedprofilePic} alt="" style={{ width: 96, height: 96, borderRadius: "50%", objectFit: "cover" }} />
        ) : (
          <Avatar name={fullname} size="96" round color={cssToken("--accent", "#d6ff4a")} fgColor={cssToken("--accent-ink", "#10140f")} textSizeRatio={1.8} maxInitials={2} />
        )}
        <div className="userName">{fullname}</div>
        <div className="userUniqueName">@{username}</div>
        {role ? <p className="user-role">{role}</p> : null}
        {fetchedData?.openToWork ? <span className="user-open">Open to work</span> : null}
        {bio ? <p className="userBio">{bio}</p> : null}
        <button className="btn btn-secondary" style={{ marginTop: 12, width: "100%" }} onClick={() => navigate("/edit-profiles")}>
          Edit profile
        </button>
        <Link className="btn btn-primary" style={{ marginTop: 8, gap: 8 }} to="/share"><Share2 size={16} aria-hidden="true" />Share profile</Link>
      </div>

      <div className="socialMediaLinks">
        {otherURL ? <a href={otherURL} aria-label="Other link"><Mail size={16} /></a> : null}
        {linkedlnURL ? <a href={linkedlnURL} aria-label="LinkedIn"><Linkedin size={16} /></a> : null}
        {xURL ? <a href={xURL} aria-label="X"><Twitter size={16} /></a> : null}
        {githubURL ? <a href={githubURL} aria-label="GitHub"><Github size={16} /></a> : null}
      </div>

      {(userLocation || education) && (
        <div className="personalInfo">
          {userLocation ? <div><MapPin size={16} />{userLocation}</div> : null}
          {education ? <div><GraduationCap size={16} />{education}</div> : null}
        </div>
      )}

      {skills.length > 0 && <div className="user-skills">{skills.map((skill) => <span key={skill}>{skill}</span>)}</div>}

      <div className="platformWrapper">
        <div
          ref={buttonRef}
          onClick={() => {
            setSelectedPlatform("overall");
            setPlatformNameToDisplay("Overall Coding Stats");
            fetchDataFromDB("overall");
          }}
          className={`platform-chip ${selectedPlatform === "overall" ? "active" : ""}`}
        >
          <span>Overall stats</span>
          <button
            className="icon-btn"
            onClick={(event) => {
              event.stopPropagation();
              navigate("/add-platform");
            }}
            aria-label="Edit platforms"
          >
            <Pencil size={16} />
          </button>
        </div>

        <div className="individualPlatformWrapper">
          {platformDetailsofUser?.map(({ platformName, platformUsername, platformLogo }) => (
            <div
              key={`platform${platformName}`}
              onClick={() => {
                handlePlatformSelection(platformName);
                fetchDataFromDB(platformName, platformUsername);
              }}
              className={`platform-chip ${selectedPlatform === platformName ? "active" : ""}`}
            >
              <span className="platform-chip-main">
                <img className="logo-tile" src={platformLogo} alt="" />
                {platformName}
              </span>
              <button
                className="icon-btn"
                onClick={(event) => {
                  event.stopPropagation();
                  postDataToDB(platformName, platformUsername);
                }}
                aria-label={`Refresh ${platformName}`}
              >
                <RefreshCw size={16} />
              </button>
            </div>
          ))}
          <Link className="platform-chip" to="/projects">
            <span className="platform-chip-main">
              <Github className="logo-tile" color="#10140f" aria-hidden="true" />
              {fetchedData.githubUsername ? "GitHub projects" : "Connect GitHub"}
            </span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </aside>
  );
};

export default MaximizedSidebar;
