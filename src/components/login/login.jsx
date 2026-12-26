import { useContext, useState } from "react";
import { Link ,useNavigate} from 'react-router-dom';
import { GlobalContext } from "../..";
import { useGoogleLogin } from "@react-oauth/google";
import { API_URL } from "../../config";

export default function LoginPage() {
    const {loggedIn,setLoggedIn,setAccessToken,setUserInfo,redirectionPath,setNotice}=useContext(GlobalContext);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const navigate=useNavigate();

    const handleGoogleLogin=useGoogleLogin({
      onSuccess:async(tokenResponse)=>{
        if (loggedIn) {
          navigate("/dashboard");
          return;
      }
        console.log(tokenResponse)
        const fetchUserInfo=await fetch(`${import.meta.env.VITE_GOOGLE_AUTH_API}`,{
          method:'GET',
          headers:{'Authorization':`Bearer ${tokenResponse.access_token}`}
        })
        const userInfo=await fetchUserInfo.json()
        console.log(userInfo);
        
        const username=userInfo.email.split('@')[0];
        console.log(username);
    
        const response = await fetch(`${API_URL}/api/user/googlelogin`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials:"include",
          body: JSON.stringify({ 
            username,
            name:userInfo.given_name,
             email:userInfo.email,
             googleId:userInfo.googleId,
             profilePic:[
              {
                profileURL:userInfo.picture,
                publicId:""
              }
             ],
             authProvider:'google',
          })
        });
        console.log(response)
        if(response.ok){
          console.log("response ok")
          const data=await response.json();
          console.log(data);
          setLoggedIn(true);
          setAccessToken(data.token.accessToken);
          setUserInfo({userData:data?.data})
          navigate(`/${redirectionPath || 'dashboard'}`);
        }
        // setLoggedIn(true);
        // setAccessToken(tokenResponse.access_token);
        
      },
      onError:(error)=>{
        console.log('Error occured',error)
      },
      scope:"openid email profile"
  
    })

    const handleLogin = async (e) => {
      e.preventDefault(); 
      try { 
        if(loggedIn){
        navigate('/dashboard');
        return;
      }
      const response = await fetch(`${API_URL}/api/user/loginUser`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials:"include",
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if(!response.ok){
        setNotice({status:'error',title:'Could not sign in',message:data.message || 'Check your email and password.'})
        return
    }

      const accessToken = data?.data?.accessToken || data?.accessToken;
      const userId = data?.data?.userId || data?.userId;

      const userDataResponse=await fetch(`${API_URL}/api/user/fetchuserdata`,{
        method:"GET",
        credentials:"include",
        headers:{
          'x-user-id': userId,
          'Authorization':`Bearer ${accessToken}`,
          'Content-Type':"application/json"
        }
      });

      const userData=await userDataResponse.json();
      setUserInfo(userData);
      setAccessToken(accessToken);
      setLoggedIn(true);
      navigate(`/${redirectionPath || "dashboard"}`);


    } catch (error) {
      console.error("Login Error:", error);
      setNotice({status:"error",title:"Could not sign in",message:"The server did not respond. Try again in a moment."});
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Welcome back</h1>
        <p className="lead">Sign in to open your dashboard and platform stats.</p>
        <form onSubmit={handleLogin}>
          <div className="field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="field password-wrap">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <button className="btn btn-primary" type="submit">Login</button>
        </form>
        <p className="auth-switch">
          New here? <Link to="/register">Create an account</Link>
        </p>
        <button className="btn btn-secondary google-btn" type="button" onClick={handleGoogleLogin}>
          Continue with Google
        </button>
      </div>
    </div>
  );
}
