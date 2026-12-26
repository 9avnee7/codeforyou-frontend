import { useEffect } from "react";
import "../Dashboard/Dashboard.css";
import { API_URL } from "../../config";

const Premium = () => {
  useEffect(() => {
    if (window.Razorpay) return;
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  const handlePayment = async (amount) => {
    const res = await fetch(`${API_URL}/v1/payment/create-order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount }),
    });

    const data = await res.json();
    if (!data.success) {
      alert("Payment could not start on this local setup.");
      return;
    }

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: amount * 100,
      currency: "INR",
      name: "CodeForYou Premium",
      description: "Unlock premium features",
      order_id: data.orderId,
      handler: function (response) {
        alert("Payment successful. ID: " + response.razorpay_payment_id);
      },
      prefill: {
        name: import.meta.env.VITE_RAZORPAY_NAME,
        email: import.meta.env.VITE_RAZORPAY_EMAIL,
        contact: import.meta.env.VITE_RAZORPAY_UPI_ID,
      },
      theme: { color: "#d6ff4a" },
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();
  };

  return (
    <div className="premium-page">
      <p className="eyebrow">Premium</p>
      <h2>Keep every platform on one record.</h2>
      <p className="lead">Free accounts can track two platforms. Premium raises that limit and unlocks the profile card.</p>

      <div className="premium-plans">
        <div className="plan-card">
          <div>
            <strong>Monthly</strong>
            <p className="lead">Billed every month</p>
            <div className="plan-price">₹120</div>
          </div>
          <button className="btn btn-secondary" onClick={() => handlePayment(120)}>Subscribe monthly</button>
        </div>
        <div className="plan-card featured">
          <div>
            <strong>Yearly</strong>
            <p>₹1,080 billed once. About ₹90 a month.</p>
            <div className="plan-price">₹90</div>
          </div>
          <button className="btn btn-accent" onClick={() => handlePayment(1080)}>Subscribe yearly</button>
        </div>
      </div>

      <div className="benefit-list">
        <div className="benefit-item">
          <strong>More than two platforms</strong>
          <p className="lead">Link every public profile you practice on, then read the combined stats.</p>
        </div>
        <div className="benefit-item">
          <strong>Badges in one place</strong>
          <p className="lead">Pull achievement badges from the connected platforms onto the dashboard.</p>
        </div>
        <div className="benefit-item">
          <strong>Profile card</strong>
          <p className="lead">Generate a shareable summary of solved counts, streaks, and badges.</p>
        </div>
      </div>
    </div>
  );
};

export default Premium;
