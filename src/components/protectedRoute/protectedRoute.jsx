import { useContext } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { GlobalContext } from '../..'

const ProtectedRoute = () => {
  const {loading,loggedIn}=useContext(GlobalContext);
    // console.log('userinfo:',userInfo)
    if(loading){
        return <div className="page-fallback">Checking your session…</div>
    }

    return loggedIn  ? <Outlet/>:<Navigate to="/home" replace />
}

export default ProtectedRoute


// const ProtectPremiumRoute=()=>{
//     const {loggedIn,userInfo}=useContext(GlobalContext);
   
//     // return loggedIn? <Login/>:<Navigate to
// }