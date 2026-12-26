import Reveal from "../motion/Reveal";

const steps = [
  {
    n: "01",
    title: "Connect a public handle",
    copy: "Add the usernames you already use. CodeForYou reads the public stats and stores them on your dashboard.",
  },
  {
    n: "02",
    title: "Read one practice record",
    copy: "Solved counts, streaks, topics, and contest history sit in one place, so contest week is easier to scan.",
  },
  {
    n: "03",
    title: "Come back tomorrow",
    copy: "Refresh a platform when you want the latest numbers. The dashboard keeps the useful history together.",
  },
];

export default function HowItWorks() {
  return (
    <section className="section">
      <Reveal>
        <p className="eyebrow">How it works</p>
        <h2>Three steps from scattered profiles to one record.</h2>
        <p className="lead">No new practice site. Just the accounts you already have, lined up so the week is readable.</p>
      </Reveal>
      <div className="steps-grid">
        {steps.map((step, index) => (
          <Reveal key={step.n} delay={index * 0.08} className="step-card">
            <span className="step-n">{step.n}</span>
            <h3>{step.title}</h3>
            <p>{step.copy}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
