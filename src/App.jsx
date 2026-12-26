import "./App.css";
import { lazy, Suspense, useContext, useEffect } from "react";
import { createBrowserRouter, Navigate, Outlet, RouterProvider, ScrollRestoration, useLocation } from "react-router-dom";
import { motion, MotionConfig } from "framer-motion";
import Navbar from "./components/navbar/navbar";
import Hero from "./components/hero/hero";
import About from "./components/about/about";
import Faq from "./components/faq/Faq";
import ContactUs from "./components/contact/contactUs";
import Testimonials from "./components/testimonials/testimonials";
import LoginPage from "./components/login/login";
import { RegisterPage } from "./components/register/register";
import Footer from "./components/footer/footer";
import { GlobalContext } from ".";
import ProtectedRoute from "./components/protectedRoute/protectedRoute";
import AdminRoute from "./components/protectedRoute/adminRoute";
import { API_URL } from "./config";
import GithubSection from "./components/github/githubSection";
import ShareSection from "./components/share/shareSection";
import Platforms from "./components/platforms/platforms";
import CtaBand from "./components/cta/ctaBand";
import { usePointerGlow, useSwipeScroll } from "./components/motion/interactions";
import { trackClick, trackOpen, trackPageView } from "./lib/activity";

const Dashboard = lazy(() => import("./components/Dashboard/Dashboard"));
// Premium is switched off for now. Restore this import and its route to bring it back.
// const Premium = lazy(() => import("./components/hero/premium"));
const Projects = lazy(() => import("./components/projects/projects"));
const Share = lazy(() => import("./components/share/share"));
const PublicProfile = lazy(() => import("./components/share/publicProfile"));
const AdminPanel = lazy(() => import("./components/adminPage/adminpage"));
const AdminLogin = lazy(() => import("./components/adminPage/adminLogin"));
const AddFeedback = lazy(() => import("./addFeedback/addFeedback"));
const SupportPage = lazy(() => import("./components/contact/supportPage"));
const Addplatform = lazy(() => import("./components/Dashboard/addPlatform/addPlatform"));
const EditProfile = lazy(() => import("./components/EditProfile/editProfile"));
const FunZone = lazy(() => import("./components/fun/FunZone"));

const HomePage = () => {
  const { hash, key } = useLocation();

  // "key" changes on every click, so pressing the same link twice scrolls again.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key]);

  return (
    <>
      <Hero />
      <About />
      <GithubSection />
      <ShareSection />
      <Platforms />
      <Testimonials />
      <Faq />
      <CtaBand />
      <ContactUs />
    </>
  );
};

// Every full page load gets the key "default", so use the path there or pages inherit each other's scroll.
const scrollKey = ({ key, pathname }) => (key === "default" ? pathname : key);

// The navbar and footer stay mounted between routes, so only the page itself changes.
const ActivityTracker = () => {
  const { pathname } = useLocation();
  const { loading, accessToken } = useContext(GlobalContext);

  useEffect(() => {
    if (loading) return;
    trackOpen(accessToken);
    trackPageView(pathname, accessToken);
  }, [loading, pathname, accessToken]);

  useEffect(() => {
    if (loading) return undefined;
    const onClick = (event) => trackClick(event.target, accessToken);
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [loading, accessToken]);

  return null;
};

const Layout = () => {
  const { pathname } = useLocation();
  const isHome = pathname === "/" || pathname === "/home";
  usePointerGlow();
  useSwipeScroll();

  return (
    <MotionConfig reducedMotion="user">
      <ActivityTracker />
      <div className="page-shell">
        <a className="skip-link" href="#main">Skip to content</a>
        <Navbar />
        <main id="main" className={isHome ? "" : "page-offset"}>
          <motion.div key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
            <Suspense fallback={<div className="page-fallback">Loading…</div>}>
              <Outlet />
            </Suspense>
          </motion.div>
        </main>
        <Footer />
        <ScrollRestoration getKey={scrollKey} />
      </div>
    </MotionConfig>
  );
};

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/home", element: <HomePage /> },
      { path: "/about", element: <About /> },
      { path: "/faqs", element: <Faq /> },
      { path: "/contact", element: <SupportPage /> },
      { path: "/support", element: <SupportPage /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/admin/login", element: <AdminLogin /> },
      { path: "/register", element: <RegisterPage /> },
      { path: "/u/:slug", element: <PublicProfile /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "/dashboard", element: <Dashboard /> },
          { path: "/add-platform", element: <Addplatform /> },
          { path: "/edit-profiles", element: <EditProfile /> },
          { path: "/projects", element: <Projects /> },
          { path: "/share", element: <Share /> },
          // { path: "/premium", element: <Premium /> },
          { path: "/addFeedback", element: <AddFeedback /> },
          { path: "/fun", element: <FunZone /> },
        ],
      },
      {
        element: <AdminRoute />,
        children: [{ path: "/admin-page", element: <AdminPanel /> }],
      },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

function App() {
  const { setAccessToken, setLoggedIn, userInfo, setUserInfo, setLoading } = useContext(GlobalContext);

  // The fallback copy keepSession reads, including profile edits made since sign-in.
  useEffect(() => {
    if (userInfo) sessionStorage.setItem("userInfo", JSON.stringify(userInfo));
  }, [userInfo]);

  const keepSession = () => {
    const saved = JSON.parse(sessionStorage.getItem("userInfo") || "null");
    if (!saved?.userData) return;
    setUserInfo((previous) => previous ?? saved);
    setLoggedIn(true);
  };

  const refresh = async () => {
    try {
      const res = await fetch(`${API_URL}/api/user/refresh`, {
        method: "POST",
        credentials: "include",
      });

      // Being rate limited or a server hiccup is not the same as being signed out.
      if (!res.ok && res.status !== 401 && res.status !== 403) {
        keepSession();
        return;
      }

      if (!res.ok) {
        setAccessToken(null);
        setLoggedIn(false);
        return;
      }

      const data = await res.json();
      const userDataResponse = await fetch(`${API_URL}/api/user/fetchuserdata`, {
        method: "GET",
        credentials: "include",
        headers: {
          "x-user-id": data?.userId,
          Authorization: `Bearer ${data.accessToken}`,
          "Content-Type": "application/json",
        },
      });

      if (!userDataResponse.ok) {
        setUserInfo(null);
        setLoggedIn(false);
        return;
      }

      const userData = await userDataResponse.json();
      setUserInfo(userData);
      setAccessToken(data.accessToken);
      setLoggedIn(true);
    } catch (e) {
      console.error("Error occurred on refreshing refreshToken", e);
      keepSession();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    refresh();
    const interval = setInterval(() => {
      refresh();
    }, 14 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  return <RouterProvider router={router} />;
}

export default App;
