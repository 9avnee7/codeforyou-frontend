import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import {useNavigate} from 'react-router-dom'
import { GlobalContext } from "../../index";
import { useGoogleLogin } from "@react-oauth/google";
import { API_URL } from "../../config";

export function RegisterPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('')
  const navigate=useNavigate();
  const {setLoggedIn,loggedIn,setAccessToken,setUserInfo,setNotice,redirectionPath}=useContext(GlobalContext);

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
      setEmail(userInfo.email);
      setPassword(userInfo.sub);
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
      if(response.ok){
        console.log("response ok")
        const data=await response.json();
        console.log(data);
        setLoggedIn(true);
        setAccessToken(data.token.accessToken);
        setUserInfo({userData:data?.data})
        navigate('/dashboard');
      }

      

      // setLoggedIn(true);
      // setAccessToken(tokenResponse.access_token);
      
    },
    onError:(error)=>{
      console.log('Error occured',error)
    },
    scope:"openid email profile"

  })
  const handleRegister=async(e)=>{
    e.preventDefault();
    console.log("handle register user frontend endpoint hit")
    try{
        const url=`${API_URL}/api/user/registerUser`;

        const res=await fetch(url,{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          credentials:"include",
          body:JSON.stringify({
            name:fullName,
            username,
            email,
            password
          })
        })
        if(res.ok){
        setLoggedIn(true);
        const data=await res.json();
        setAccessToken(data.data.accessToken);
        setUserInfo({userData:data.userInfo})
        navigate(`/${redirectionPath || 'dashboard'}`);
        }
        else{
        const data=await res.json().catch(()=>({}));
        setNotice({status:"error",title:"Account not created",message:data.message || "Check the details and try again."});
        }
    }
    catch(e){
      console.log(e);
        setNotice({status:"error",title:"Account not created",message:"The server did not respond. Try again in a moment."});
    }
  }
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>Create an account</h1>
          <p className="lead">Track seven coding platforms and your GitHub projects for free.</p>
          <form onSubmit={handleRegister}>
            <div className="field">
              <label htmlFor="register-name">Full name</label>
              <input id="register-name" type="text" onChange={(e)=>setFullName(e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="register-username">Username</label>
              <input id="register-username" type="text" onChange={(e)=>setUsername(e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="register-email">Email</label>
              <input id="register-email" type="email" onChange={(e)=>setEmail(e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="register-password">Password</label>
              <input id="register-password" type="password" onChange={(e)=>setPassword(e.target.value)} minLength={8} required />
            </div>
            <button className="btn btn-primary" type="submit">Register</button>
          </form>
          <p className="auth-switch">
            Already have an account? <Link to="/login">Login</Link>
          </p>
          <button className="btn btn-secondary google-btn" type="button" onClick={handleGoogleLogin}>
            Continue with Google
          </button>
        </div>
      </div>
    );
  }
  