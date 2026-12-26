import { useContext, useEffect, useState } from "react";
import "./Dashboard.css";
import MinimizedSidebar from "./leftPaneDashboard/minimizedSidebar";
import MaximizedSidebar from "./leftPaneDashboard/maximisedSidebar";
import { GlobalContext } from "../../index";
import RightPane from "./rightPaneDashboard/rightPane";
import { useDashboardPrefs } from "../../lib/dashboardPrefs";

const Dashboard = () => {
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const { sideBar, setSideBar, userInfo } = useContext(GlobalContext);
  const [prefs, updatePrefs] = useDashboardPrefs(userInfo?.userData?.username);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    setSideBar(windowWidth < 869);
  }, [windowWidth, setSideBar]);

  return (
    <div
      className={`dashboardWrapper ${sideBar ? "is-compact" : ""}`}
      data-density={prefs.density}
      data-layout={prefs.layout}
    >
      {!sideBar ? <MaximizedSidebar /> : <MinimizedSidebar />}
      <RightPane prefs={prefs} onCustomize={updatePrefs} />
    </div>
  );
};

export default Dashboard;
