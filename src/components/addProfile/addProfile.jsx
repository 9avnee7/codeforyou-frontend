import { useNavigate } from "react-router-dom";
import boostImage from "../../assets/undraw_portfolio-update_6bro.svg";

const AddProfile = () => {
  const navigate = useNavigate();

  return (
    <div className="empty-dashboard">
      <div>
        <p className="eyebrow">Dashboard</p>
        <h2>Add a platform to start the record.</h2>
        <p className="lead">Connect LeetCode, GeeksforGeeks, Codeforces, Coding Ninjas, CodeChef, AtCoder, or HackerRank. The dashboard fills in once a public username is saved.</p>
        <img src={boostImage} alt="" width={360} height={270} />
        <button className="btn btn-primary" onClick={() => navigate("/add-platform")}>
          Add platforms
        </button>
      </div>
    </div>
  );
};

export default AddProfile;
