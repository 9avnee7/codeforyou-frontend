import { useState, useEffect, useContext } from "react";
import { platformDetails } from "../../platformApi/api";
import { GlobalContext } from "../../../index";
import { Link } from "react-router-dom";
import { CheckCircle2, CircleAlert, Github, LoaderCircle } from "lucide-react";
import './addPlatform.css'
import '../Dashboard.css'
import { API_URL } from "../../../config";

const authHeaders = (userId) => ({
    "Content-Type": "application/json",
    ...(userId ? { "x-user-id": userId } : {}),
});

const AddPlatform = () => {
    const [loading, setLoading] = useState({});
    const { postDataToDB, rightPaneLoading, userInfo, setUserInfo, setNotice } = useContext(GlobalContext)
    const [validUsername, setValidUsername] = useState({});
    const [usernames, setUsernames] = useState({});

    const [pName, setPName] = useState('');
    const [username, setUsername] = useState('')
    const [drafts, setDrafts] = useState({})
    const [removing, setRemoving] = useState("");
    const [verify, setVerify] = useState({});
    const [copied, setCopied] = useState("");

    const userPlatformDetails = userInfo?.userData?.platformDetails;
    const userId = userInfo?.userData?._id;

    // Debounce effect for API call
    useEffect(() => {
        const debounce = setTimeout(() => {
            if (username.trim().length === 0) {
                setLoading((prev) => ({ ...prev, [pName]: false }))
                setValidUsername((prev) => ({ ...prev, [pName]: '' }));
            }
            if (username.length && pName.length) {
                handleUsernameChange(username, pName);
            }

        }, 900);

        return () => clearTimeout(debounce);
    }, [username, pName]);

    const handleUsernameChange = async (pUsername, pName) => {
        setLoading((prev) => ({ ...prev, [pName]: true }));

        if (pName.toLowerCase().trim() === "leetcode") {
            try {
                const res = await fetch(`${API_URL}/scrape/leetcode?username=${pUsername}`, {
                    method: "GET",
                    headers: { "Content-Type": "application/json" },
                });

                if (res.ok) {
                    const response = await res.json();
                    const isValid = response?.userPublicProfile?.matchedUser !== null;
                    setValidUsername((prev) => ({ ...prev, [pName]: isValid }));
                    setUsernames((prev) => ({ ...prev, [pName]: username }))
                } else {
                    setValidUsername((prev) => ({ ...prev, [pName]: false }));
                }
            } catch (error) {
                console.error("API Error:", error);
                setValidUsername((prev) => ({ ...prev, [pName]: false }));
            } finally {
                setLoading((prev) => ({ ...prev, [pName]: false }));

            }
        }
        if (pName.toLowerCase().trim() === "geeksforgeeks") {
            try {
                const today = new Date;
                const year = today.getFullYear();
                const handle = username;
                const requestType = 'getYearwiseUserSubmissions'
                const res = await fetch(`${API_URL}/api/gfg-user/submission/${year}/${handle}/${requestType}`, {
                    method: "GET",
                    headers: { "Content-Type": "application/json" },
                });

                if (res.ok) {

                    setValidUsername((prev) => ({ ...prev, [pName]: true }));
                    setUsernames((prev) => ({ ...prev, [pName]: username }))
                } else {
                    setValidUsername((prev) => ({ ...prev, [pName]: false }));
                }
            } catch (error) {
                console.error("API Error:", error);
                setValidUsername((prev) => ({ ...prev, [pName]: false }));
            } finally {
                setLoading((prev) => ({ ...prev, [pName]: false }));

            }
        }
        if (pName.toLowerCase().trim() === "coding ninjas") {
            console.log('validating coding ninjas')
            try {
                const res = await fetch(`${API_URL}/api/ninja-user/${username}`, {
                    method: "GET",
                    headers: { "Content-Type": "application/json" },
                });
                console.log(res);

                if (res.ok) {

                    setValidUsername((prev) => ({ ...prev, [pName]: true }));
                    setUsernames((prev) => ({ ...prev, [pName]: username }))
                } else {
                    setValidUsername((prev) => ({ ...prev, [pName]: false }));
                }
            } catch (error) {
                console.error("API Error:", error);
                setValidUsername((prev) => ({ ...prev, [pName]: false }));
            } finally {
                setLoading((prev) => ({ ...prev, [pName]: false }));

            }
        }
        if (["codechef", "atcoder", "hackerrank"].includes(pName.toLowerCase().trim())) {
            try {
                const res = await fetch(`${API_URL}/api/platform-lookup/${pName.toLowerCase().trim()}/${encodeURIComponent(pUsername.trim())}`);
                setValidUsername((prev) => ({ ...prev, [pName]: res.ok }));
                if (res.ok) setUsernames((prev) => ({ ...prev, [pName]: pUsername }));
            } catch (error) {
                console.error("API Error:", error);
                setValidUsername((prev) => ({ ...prev, [pName]: false }));
            } finally {
                setLoading((prev) => ({ ...prev, [pName]: false }));
            }
        }
        if (pName.toLowerCase().trim() === "codeforces") {
            console.log('validating coding ninjas')
            try {
                const res = await fetch(`${import.meta.env.VITE_CODEFORCES_API_URL}=${username}`);
                console.log(res);

                if (res.ok) {

                    setValidUsername((prev) => ({ ...prev, [pName]: true }));
                    setUsernames((prev) => ({ ...prev, [pName]: username }))
                } else {
                    setValidUsername((prev) => ({ ...prev, [pName]: false }));
                }
            } catch (error) {
                console.error("API Error:", error);
                setValidUsername((prev) => ({ ...prev, [pName]: false }));
            } finally {
                setLoading((prev) => ({ ...prev, [pName]: false }));

            }
        }
    };

    const removePlatform = async (platformName) => {
        if (removing !== platformName) {
            setRemoving(platformName);
            return;
        }
        setNotice({ status: "loading", title: `Removing ${platformName}`, message: "Taking this profile off your dashboard." });
        try {
            const res = await fetch(`${API_URL}/api/user/removeUserPlatform`, {
                method: "POST",
                credentials: "include",
                headers: authHeaders(userId),
                body: JSON.stringify({ platformname: platformName }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.message || "The platform could not be removed.");
            setUserInfo({ userData: data.userData });
            sessionStorage.setItem("userInfo", JSON.stringify({ userData: data.userData }));
            setDrafts((prev) => ({ ...prev, [platformName]: "" }));
            setVerify((prev) => ({ ...prev, [platformName]: null }));
            setRemoving("");
            setNotice({ status: "success", title: `${platformName} removed`, message: "It is no longer on your dashboard or public profile." });
        } catch (error) {
            setRemoving("");
            setNotice({ status: "error", title: "Could not remove the platform", message: error.message });
        }
    };

    const copyCode = async (platformName, code) => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(platformName);
            setTimeout(() => setCopied((current) => (current === platformName ? "" : current)), 2000);
        } catch {
            setVerify((prev) => ({ ...prev, [platformName]: { ...(prev[platformName] || {}), error: "Your browser blocked copying. Select the code and copy it." } }));
        }
    };

    const startVerify = async (platformName) => {
        setVerify((prev) => ({ ...prev, [platformName]: { ...(prev[platformName] || {}), busy: true, error: "" } }));
        try {
            const res = await fetch(`${API_URL}/api/user/startPlatformVerify`, {
                method: "POST",
                credentials: "include",
                headers: authHeaders(userId),
                body: JSON.stringify({ platformname: platformName }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.message || "Verification could not start.");
            setVerify((prev) => ({ ...prev, [platformName]: { ...data, busy: false, error: "" } }));
            setUserInfo((previous) => ({
                ...previous,
                userData: {
                    ...previous?.userData,
                    platformDetails: (previous?.userData?.platformDetails || []).map((item) => (
                        item.platformName === platformName ? { ...item, verifyCode: data.code } : item
                    )),
                },
            }));
        } catch (error) {
            setVerify((prev) => ({ ...prev, [platformName]: { busy: false, error: error.message } }));
        }
    };

    const connectedCount = (userPlatformDetails || []).filter((item) => item.platformUsername).length;
    const connectedPlatforms = platformDetails.filter(({ platformName }) => userPlatformDetails?.some((item) => item.platformName === platformName && item.platformUsername));
    const openPlatforms = platformDetails.filter(({ platformName }) => !connectedPlatforms.some((item) => item.platformName === platformName));

    const renderPlatform = ({ platformName, logo }) => {
        const platformData = userPlatformDetails?.find(data => data.platformName === platformName);
        const proof = verify[platformName];
        const saved = platformData?.platformUsername || "";
        const draft = drafts[platformName] ?? saved;
        const dirty = draft.trim() !== saved;
        const connected = Boolean(saved);
        const actionLabel = !connected ? "Connect" : dirty ? "Save" : "Refresh";
        return (
            <div key={platformName} className={`platform-line${connected ? " is-connected" : ""}${platformData?.verified ? " is-verified" : ""}`}>
                <div className="platform-line-id">
                    <img className="logo-tile" src={logo} alt="" />
                    <div>
                        <strong>{platformName}</strong>
                        <small>{platformData?.verified ? "Verified" : connected ? "Saved, not verified" : "Not connected"}</small>
                    </div>
                </div>
                <input
                    value={draft}
                    placeholder="Username"
                    aria-label={`${platformName} username`}
                    type="text"
                    onChange={(e) => {
                        const nextUsername = e.target.value;
                        setDrafts((prev) => ({ ...prev, [platformName]: nextUsername }));
                        setUsername(nextUsername);
                        setPName(platformName);
                    }}
                />
                <span className="platform-line-check">
                    {loading[platformName] ? (
                        <LoaderCircle size={20} className="notice-spin" aria-label="Checking username" />
                    ) : validUsername[platformName] ? (
                        <CheckCircle2 size={20} color="#8ee0b0" />
                    ) : validUsername[platformName] === false ? (
                        <CircleAlert size={20} color="#ff8b80" />
                    ) : null}
                </span>
                <div className="platform-actions">
                    <button
                        onClick={() => postDataToDB(platformName, draft)}
                        className={`btn ${!connected || dirty ? "btn-primary" : "btn-secondary"}`}
                        disabled={Boolean(rightPaneLoading[platformName]) || !draft.trim()}>
                        {rightPaneLoading[platformName] ? (
                            <>
                                <LoaderCircle size={16} className="notice-spin" />
                                Saving…
                            </>
                        ) : actionLabel}
                    </button>
                    {connected && (
                        <>
                            <button type="button" className="text-action" onClick={() => removePlatform(platformName)}>
                                {removing === platformName ? "Confirm remove" : "Remove"}
                            </button>
                            {removing === platformName && (
                                <button type="button" className="text-action" onClick={() => setRemoving("")}>Cancel</button>
                            )}
                        </>
                    )}
                </div>
                {connected && !platformData.verified && (
                    <div className="platform-verify">
                        {!proof?.code ? (
                            <button type="button" className="text-action" onClick={() => startVerify(platformName)} disabled={proof?.busy}>
                                {proof?.busy ? "Preparing a code…" : platformData.verifyCode ? "Continue verification" : "Verify this profile"}
                            </button>
                        ) : (
                            <>
                                <p>{proof.instruction}</p>
                                <code>{proof.code}</code>
                                <button type="button" className="btn btn-secondary" onClick={() => copyCode(platformName, proof.code)}>
                                    {copied === platformName ? "Copied" : "Copy code"}
                                </button>
                                <button type="button" className="btn btn-secondary" onClick={() => checkVerify(platformName)} disabled={proof.busy}>
                                    {proof.busy ? "Checking…" : "Check profile"}
                                </button>
                            </>
                        )}
                        {proof?.error && <p className="platform-verify-error" role="alert">{proof.error}</p>}
                    </div>
                )}
            </div>
        );
    };

    const checkVerify = async (platformName) => {
        setVerify((prev) => ({ ...prev, [platformName]: { ...(prev[platformName] || {}), busy: true, error: "" } }));
        try {
            const res = await fetch(`${API_URL}/api/user/checkPlatformVerify`, {
                method: "POST",
                credentials: "include",
                headers: authHeaders(userId),
                body: JSON.stringify({ platformname: platformName }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.message || "The profile could not be checked.");
            setUserInfo({ userData: data.userData });
            sessionStorage.setItem("userInfo", JSON.stringify({ userData: data.userData }));
            setVerify((prev) => ({ ...prev, [platformName]: { verified: true, busy: false, error: "" } }));
            setNotice({ status: "success", title: `${platformName} verified`, message: "The public profile showed your code." });
        } catch (error) {
            setVerify((prev) => ({ ...prev, [platformName]: { ...(prev[platformName] || {}), busy: false, error: error.message } }));
        }
    };

    return (
        <div className="add-platform-page">
            <header className="platform-desk-head">
                <div>
                    <p className="eyebrow">Platforms</p>
                    <h2>Connect the accounts you already use.</h2>
                    <p className="lead">Enter a public username. CodeForYou checks it, then stores the stats on your dashboard. Verify a profile to show that the handle is yours.</p>
                </div>
                <p className="platform-desk-count"><strong>{connectedCount}</strong> connected</p>
            </header>
            {connectedPlatforms.length > 0 && (
                <section className="platform-desk-group">
                    <h3>On the dashboard</h3>
                    {connectedPlatforms.map(renderPlatform)}
                </section>
            )}
            {openPlatforms.length > 0 && (
                <section className="platform-desk-group">
                    <h3>Not connected</h3>
                    {openPlatforms.map(renderPlatform)}
                </section>
            )}
            <section className="platform-desk-group">
                <h3>Projects</h3>
                <div className="platform-line is-github">
                    <div className="platform-line-id">
                        <Github className="logo-tile" color="#10140f" aria-hidden="true" />
                        <div>
                            <strong>GitHub</strong>
                            <small>{userInfo?.userData?.githubUsername ? `Connected as ${userInfo.userData.githubUsername}` : "Public projects and languages"}</small>
                        </div>
                    </div>
                    <Link className="btn btn-secondary" to="/projects">{userInfo?.userData?.githubUsername ? "Manage" : "Connect"}</Link>
                </div>
            </section>
        </div>
    );
};

export default AddPlatform;
