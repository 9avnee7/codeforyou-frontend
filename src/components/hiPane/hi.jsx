import { useContext } from "react";
import { GlobalContext } from "../../index";

const HiUser = () => {
  const { userInfo, loggedIn } = useContext(GlobalContext);

  if (!userInfo || !userInfo?.userData?.name || !loggedIn) return null;

  return (
    <div className="signed-in-banner">
      <p className="eyebrow">Signed in</p>
      <h2>Hi, {userInfo.userData.name}</h2>
    </div>
  );
};

export default HiUser;
