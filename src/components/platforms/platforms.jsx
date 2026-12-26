import { ArrowUpRight, Github } from "lucide-react";
import { platformDetails } from "../platformApi/api";
import Reveal from "../motion/Reveal";

const platforms = [
  { key: "Leetcode", name: "LeetCode", detail: "Problems, streaks, badges", href: "https://leetcode.com/" },
  { key: "GeeksforGeeks", name: "GeeksforGeeks", detail: "Submissions and activity", href: "https://www.geeksforgeeks.org/" },
  { key: "CodeForces", name: "Codeforces", detail: "Rating and contests", href: "https://codeforces.com/" },
  { key: "Coding Ninjas", name: "Coding Ninjas", detail: "Progress and badges", href: "https://www.codingninjas.com/" },
  { key: "CodeChef", name: "CodeChef", detail: "Rating, contests, activity", href: "https://www.codechef.com/" },
  { key: "AtCoder", name: "AtCoder", detail: "Solved problems and rating", href: "https://atcoder.jp/" },
  { key: "HackerRank", name: "HackerRank", detail: "Badges and practice", href: "https://www.hackerrank.com/" },
];

export default function Platforms() {
  return (
    <section className="section">
      <Reveal>
        <h2>The sites you already grind, on one desk.</h2>
        <p className="lead platform-lead">Eight boards, one scan. Open a site in a new tab.</p>
      </Reveal>
      <ul className="platform-grid">
        {platforms.map((platform, index) => (
          <Reveal as="li" key={platform.key} delay={index * 0.04}>
            <a href={platform.href} target="_blank" rel="noopener noreferrer" aria-label={`${platform.name}, opens in a new tab`}>
              <img className="logo-tile" src={platformDetails.find((item) => item.platformName === platform.key)?.logo} alt="" />
              <span className="platform-copy">
                <strong>{platform.name}</strong>
                <span>{platform.detail}</span>
              </span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </Reveal>
        ))}
        <Reveal as="li" delay={platforms.length * 0.04}>
          <a href="https://github.com/" target="_blank" rel="noopener noreferrer" aria-label="GitHub, opens in a new tab">
            <Github className="logo-tile" color="#10140f" aria-hidden="true" />
            <span className="platform-copy">
              <strong>GitHub</strong>
              <span>Projects and languages</span>
            </span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </Reveal>
      </ul>
    </section>
  );
}
