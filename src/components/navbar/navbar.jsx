import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Avatar from "react-avatar";
import {
  ChevronDown, CircleHelp, Gamepad2, Github, Home, Info, LayoutDashboard, LogIn, LogOut, Mail, Menu, MessageSquare, Plug, Search, Share2, ShieldCheck, UserPlus, UserRound, X,
} from "lucide-react";
import { GlobalContext } from "../..";
import { API_URL } from "../../config";
import { platformDetails } from "../platformApi/api";
import { clearCache } from "../../lib/clientCache";
import { cssToken, useThemeName } from "../../lib/theme";
import { useDismiss, useScrollProgress } from "../motion/interactions";
import CommandPalette from "./CommandPalette";
import ContestClock, { ContestList, useContests } from "./ContestClock";
import ThemeSwitcher from "./ThemeSwitcher";
import "./navbar.css";

const publicLinks = [
  { to: "/", label: "Home", icon: Home },
  { to: "/#how-it-works", label: "How it works", icon: Info },
  { to: "/#github", label: "GitHub", icon: Github },
  { to: "/#share", label: "Share", icon: Share2 },
  { to: "/#faqs", label: "FAQs", icon: CircleHelp },
  { to: "/#contact", label: "Contact", icon: Mail },
];

const memberLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/add-platform", label: "Platforms", icon: Plug },
  { to: "/projects", label: "GitHub", icon: Github },
  { to: "/share", label: "Share", icon: Share2 },
  { to: "/fun", label: "Fun Zone", icon: Gamepad2 },
  // Premium is switched off for now.
  // { to: "/premium", label: "Premium", icon: Crown },
];

const adminLink = { to: "/admin/login", label: "Admin", icon: ShieldCheck };
const isApple = /Mac|iPhone|iPad/.test(navigator.platform);

const Navbar = () => {
  const { loggedIn, setLoggedIn, setAccessToken, setUserInfo, setRedirectionPath, userInfo } = useContext(GlobalContext);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [hovered, setHovered] = useState(null);
  const account = useRef(null);
  const header = useRef(null);
  const navigate = useNavigate();
  const { pathname, key: visit } = useLocation();
  const scrollProgress = useScrollProgress();
  const contests = useContests();
  useThemeName();
  const avatarFill = cssToken("--accent", "#d6ff4a");
  const avatarInk = cssToken("--accent-ink", "#10140f");

  const user = userInfo?.userData;
  const profileURL = user?.profilePic?.[0]?.profileURL;
  const connected = useMemo(
    () => (user?.platformDetails || []).map((item) => ({ ...item, ...platformDetails.find((platform) => platform.platformName === item.platformName) })),
    [user]
  );

  const links = useMemo(() => {
    if (!loggedIn) return publicLinks;
    return user?.user === "admin" ? [...memberLinks, adminLink] : memberLinks;
  }, [loggedIn, user]);

  useDismiss(account, accountOpen, () => setAccountOpen(false));
  useDismiss(header, drawerOpen, () => setDrawerOpen(false));

  useEffect(() => {
    setDrawerOpen(false);
    setAccountOpen(false);
  }, [pathname, visit]);

  useEffect(() => {
    const handleKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/api/user/logout`, { method: "POST", credentials: "include" });
    } catch (error) {
      console.error("Logout request failed:", error);
    }

    if (userInfo?.authProvider === "google" && window.google?.accounts?.id) {
      window.google.accounts.id.revoke(userInfo.email, () => {});
    }

    sessionStorage.clear();
    clearCache();
    setAccessToken(null);
    setLoggedIn(false);
    setUserInfo(null);
    navigate("/");
  };

  const goToLogin = () => setRedirectionPath("dashboard");

  const toCommand = ({ to, label, icon }) => ({ id: to.replace(/\W/g, "") || "home", label, icon, run: () => navigate(to) });
  const commands = loggedIn
    ? [
        ...links.map(toCommand),
        toCommand({ to: "/edit-profiles", label: "Edit profile", icon: UserRound }),
        ...connected.filter((item) => item.link).map((item) => ({
          id: `profile-${item.platformName.replace(/\W/g, "")}`,
          label: `Open ${item.platformName} profile`,
          hint: item.platformUsername,
          logo: item.logo,
          run: () => window.open(`${item.link}${encodeURIComponent(item.platformUsername)}`, "_blank", "noopener"),
        })),
        toCommand({ to: "/addFeedback", label: "Share feedback", icon: MessageSquare }),
        toCommand({ to: "/support", label: "Your queries", icon: Mail }),
        ...publicLinks.map((link) => toCommand(link.label === "GitHub" ? { ...link, label: "About the GitHub feature" } : link)),
        { id: "logout", label: "Log out", icon: LogOut, run: handleLogout },
      ]
    : [
        ...publicLinks.map(toCommand),
        toCommand({ to: "/login", label: "Log in", icon: LogIn }),
        toCommand({ to: "/register", label: "Create account", icon: UserPlus }),
      ];

  const avatar = (size) =>
    profileURL ? (
      <img className="nav-avatar" src={profileURL} alt="" style={{ width: size, height: size }} />
    ) : (
      <Avatar name={user?.name || user?.username} size={String(size)} round="10px" color={avatarFill} fgColor={avatarInk} maxInitials={2} />
    );

  const current = links.find((link) => link.to === (pathname === "/home" ? "/" : pathname))?.to;
  const highlighted = hovered ?? current;

  return (
    <header className="site-nav" ref={header}>
      <div className="nav-inner">
        <Link to="/" className="brand" aria-label="CodeForYou home">
          <span className="brand-mark" aria-hidden="true">
            {Array.from({ length: 9 }, (_, index) => <i key={index} />)}
          </span>
          <span className="brand-name">CodeForYou</span>
        </Link>

        <nav className="nav-links" aria-label="Primary" onPointerLeave={() => setHovered(null)}>
          {links.map(({ to, label }) => (
            <Link key={to} to={to} className={current === to ? "active" : undefined} aria-current={current === to ? "page" : undefined} onPointerEnter={() => setHovered(to)} onFocus={() => setHovered(to)} onBlur={() => setHovered(null)}>
              {highlighted === to && (
                <motion.span layoutId="nav-highlight" className="nav-highlight" transition={{ type: "spring", stiffness: 480, damping: 36 }} />
              )}
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <ContestClock contests={contests} />

          <button type="button" className="nav-search" aria-label="Search pages and profiles" onClick={() => setPaletteOpen(true)}>
            <Search size={16} aria-hidden="true" />
            <kbd>{isApple ? "⌘K" : "Ctrl K"}</kbd>
          </button>

          <ThemeSwitcher />

          {loggedIn ? (
            <div className="nav-account" ref={account}>
              <button type="button" className="account-trigger" aria-label="Account menu" aria-expanded={accountOpen} onClick={() => setAccountOpen((open) => !open)}>
                {avatar(32)}
                <ChevronDown size={16} aria-hidden="true" />
              </button>
              <AnimatePresence>
                {accountOpen && (
                  <motion.div
                    className="nav-popover account-popover"
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.16 }}
                  >
                    <div className="account-head">
                      {avatar(44)}
                      <div>
                        <strong>{user?.name}</strong>
                        <small>@{user?.username}</small>
                      </div>
                    </div>
                    <Link className="account-platforms" to="/add-platform">
                      <span className="account-platform-logos">
                        {platformDetails.map((platform) => (
                          <img
                            key={platform.platformName}
                            className={`logo-tile ${connected.some((item) => item.platformName === platform.platformName) ? "" : "is-off"}`}
                            src={platform.logo}
                            alt=""
                          />
                        ))}
                      </span>
                      <span>{connected.length} of {platformDetails.length} connected</span>
                    </Link>
                    <Link className="account-item" to="/share"><Share2 size={16} /> Share profile</Link>
                    <Link className="account-item" to="/edit-profiles"><UserRound size={16} /> Edit profile</Link>
                    <Link className="account-item" to="/addFeedback"><MessageSquare size={16} /> Share feedback</Link>
                    <Link className="account-item" to="/support"><Mail size={16} /> Your queries</Link>
                    <button type="button" className="account-item" onClick={handleLogout}><LogOut size={16} /> Log out</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="nav-auth">
              <Link className="btn btn-secondary" to="/login" onClick={goToLogin}>Log in</Link>
              <Link className="btn btn-primary" to="/register">Register</Link>
            </div>
          )}

          <button type="button" className="menu-toggle" aria-label={drawerOpen ? "Close menu" : "Open menu"} aria-expanded={drawerOpen} onClick={() => setDrawerOpen((open) => !open)}>
            {drawerOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <div className="nav-progress" aria-hidden="true">
        <motion.span style={{ scaleX: scrollProgress }} />
      </div>

      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            className="mobile-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <nav aria-label="Mobile">
              {(loggedIn ? [...links, { to: "/edit-profiles", label: "Edit profile", icon: UserRound }] : links).map(({ to, label, icon: Icon }, index) => (
                <motion.div key={to} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 + index * 0.035 }}>
                  <Link to={to} className={current === to ? "active" : undefined} aria-current={current === to ? "page" : undefined}><Icon size={20} aria-hidden="true" />{label}</Link>
                </motion.div>
              ))}
            </nav>
            {contests.length > 0 && (
              <div className="drawer-contests">
                <p className="nav-popover-title">Next on Codeforces</p>
                <ContestList contests={contests.slice(0, 2)} />
              </div>
            )}
            {loggedIn ? (
              <button type="button" className="btn btn-secondary" onClick={handleLogout}>Log out</button>
            ) : (
              <div className="drawer-auth">
                <Link className="btn btn-secondary" to="/login" onClick={goToLogin}>Log in</Link>
                <Link className="btn btn-primary" to="/register">Register</Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <CommandPalette open={paletteOpen} commands={commands} onClose={() => setPaletteOpen(false)} />
    </header>
  );
};

export default Navbar;
