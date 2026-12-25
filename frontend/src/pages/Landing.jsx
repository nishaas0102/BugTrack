import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const features = [
  { icon: '🐛', title: 'Smart Bug Tracking', desc: 'Capture, prioritize and resolve bugs with a clean, intuitive workflow built for fast-moving teams.' },
  { icon: '📊', title: 'Real-time Dashboard', desc: 'Visualize bug status, priority distribution and team workload at a glance with live charts.' },
  { icon: '👥', title: 'Role-based Access', desc: 'Admins, developers and testers each get exactly the permissions they need — nothing more.' },
  { icon: '💬', title: 'Team Collaboration', desc: 'Comment on bugs, mention teammates and keep every discussion tied to the issue.' },
  { icon: '🔍', title: 'Powerful Search & Filters', desc: 'Find any bug instantly by title, status, priority or assignee with server-side filtering.' },
  { icon: '🔗', title: 'GitHub Integration', desc: 'Link every project to its repository so context is always one click away.' },
];

const steps = [
  { num: '01', title: 'Create a Project', desc: 'Set up your project, add team members and link your GitHub repo.' },
  { num: '02', title: 'Report Bugs', desc: 'Testers file bugs with priority and steps to reproduce in seconds.' },
  { num: '03', title: 'Track & Fix', desc: 'Developers pick up assigned bugs and move them through the lifecycle.' },
  { num: '04', title: 'Verify & Ship', desc: 'Testers verify fixes, close bugs and release with confidence.' },
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="landing-page">
      {/* Navbar */}
      <nav className="landing-nav">
        <div className="landing-logo">
          <img src="/bug.svg" alt="BugTrack" />
          <span>Bug<em>Track</em></span>
        </div>
        <div className="landing-nav-links">
          <a href="#features">Features</a>
          <a href="#how">How it Works</a>
          <a href="#cta">Get Started</a>
        </div>
        <div className="landing-nav-actions">
          {user ? (
            <Link to="/dashboard" className="btn btn-primary btn-sm">Open Dashboard →</Link>
          ) : (
            <>
              <Link to="/login" className="landing-link">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="landing-hero">
        <div className="hero-bg">
          <div className="hero-orb o1"></div>
          <div className="hero-orb o2"></div>
          <div className="hero-orb o3"></div>
          <div className="hero-grid"></div>
        </div>
        <div className="hero-content">
          <div className="hero-badge">
            <span className="pulse-dot"></span> Built for modern dev teams
          </div>
          <h1>
            Ship great software with<br />
            <span className="gradient-text">automated bug tracking</span>
          </h1>
          <p className="hero-sub">
            A simple, fast and scalable bug tracking system that helps your team
            report, assign and resolve issues — so you deliver on time, every time.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary btn-lg">Get Started Free →</Link>
            <Link to="/login" className="btn btn-ghost btn-lg">Live Demo Login</Link>
          </div>
          <div className="hero-stats">
            <div className="h-stat"><strong>3</strong><span>Team Roles</span></div>
            <div className="h-stat-divider"></div>
            <div className="h-stat"><strong>5</strong><span>Bug Statuses</span></div>
            <div className="h-stat-divider"></div>
            <div className="h-stat"><strong>100%</strong><span>Open Source</span></div>
          </div>
        </div>

        {/* Hero visual — floating bug cards */}
        <div className="hero-visual">
          <div className="float-card fc1">
            <div className="fc-header">
              <span className="fc-dot red"></span> Critical
            </div>
            <p>Payment gateway returns 500 on checkout</p>
            <div className="fc-footer"><span>🎯 Nisha</span><span>Open</span></div>
          </div>
          <div className="float-card fc2">
            <div className="fc-header">
              <span className="fc-dot green"></span> Resolved
            </div>
            <p>Product image not loading on listing page</p>
            <div className="fc-footer"><span>🎯 Arun</span><span>Verified ✓</span></div>
          </div>
          <div className="float-card fc3">
            <div className="fc-header">
              <span className="fc-dot yellow"></span> In Progress
            </div>
            <p>Cart quantity not updating total price</p>
            <div className="fc-footer"><span>🎯 Priya</span><span>Fixing</span></div>
          </div>
          <div className="hero-magnifier">🔍</div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="landing-section">
        <div className="section-tag">✦ Features</div>
        <h2 className="section-title">Everything your team needs to <span className="gradient-text">squash bugs</span></h2>
        <p className="section-sub">From first report to final verification — one clean workflow.</p>
        <div className="features-grid">
          {features.map((f) => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="landing-section alt">
        <div className="section-tag">✦ Workflow</div>
        <h2 className="section-title">From bug to fix in <span className="gradient-text">four steps</span></h2>
        <div className="steps-row">
          {steps.map((s, i) => (
            <div key={s.num} className="step-card">
              <div className="step-num">{s.num}</div>
              {i < steps.length - 1 && <div className="step-arrow">→</div>}
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section id="cta" className="landing-cta">
        <div className="cta-card">
          <h2>Ready to build bug-free software?</h2>
          <p>Join your team on BugTrack and start shipping with confidence.</p>
          <Link to="/register" className="btn btn-white btn-lg">Create Free Account →</Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-logo">
          <img src="/bug.svg" alt="BugTrack" />
          <span>Bug<em>Track</em></span>
        </div>
        <p>Track. Fix. Ship. — A MERN stack bug tracking system.</p>
      </footer>
    </div>
  );
}
