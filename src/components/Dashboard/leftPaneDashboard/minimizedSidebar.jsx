import { useContext, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { GlobalContext } from "../../../index";
import { platformDetails } from "../../platformApi/api";
import { Layers, Menu, User } from "lucide-react";

const MinimizedSidebar = () => {
  const {
    selectedPlatform,
    setSelectedPlatform,
    handleSideBar,
    handlePlatformSelection,
    setPlatformNameToDisplay,
    fetchDataFromDB,
    platformDetailsofUser,
    setPlatformDetailsofUser,
    userInfo,
  } = useContext(GlobalContext);

  const location = useLocation();
  const buttonRef = useRef(null);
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
    <aside className="minimizedSideBar">
      <button className="mini-chip" onClick={handleSideBar} aria-label="Expand sidebar">
        <Menu size={20} />
      </button>
      <button className={`mini-chip ${selectedPlatform === "profile" ? "active" : ""}`} onClick={() => navigate("/edit-profiles")} aria-label="Profile">
        <User size={20} />
      </button>
      <button
        ref={buttonRef}
        className={`mini-chip ${selectedPlatform === "overall" ? "active" : ""}`}
        onClick={() => {
          setSelectedPlatform("overall");
          setPlatformNameToDisplay("Overall Coding Stats");
          fetchDataFromDB("overall");
        }}
        aria-label="Overall stats"
      >
        <Layers size={20} />
      </button>
      {platformDetailsofUser?.map(({ platformName, platformUsername, platformLogo }) => (
        <button
          key={`platform${platformName}`}
          className={`mini-chip ${selectedPlatform === platformName ? "active" : ""}`}
          onClick={() => {
            handlePlatformSelection(platformName);
            fetchDataFromDB(platformName, platformUsername);
          }}
          aria-label={platformName}
        >
          <img className="logo-tile" src={platformLogo} alt="" />
        </button>
      ))}
    </aside>
  );
};

export default MinimizedSidebar;
