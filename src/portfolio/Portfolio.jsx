// The portfolio landing page — dark, slate/indigo aesthetic. Styling lives in
// src/index.css. The AI-twin widget is mounted separately (see App.jsx) as a
// floating launcher.
import photo from '../assets/shmuel.jpg';

// The Agentic Flow diagram is a static hand-authored SVG; we keep it verbatim
// (via dangerouslySetInnerHTML) rather than hand-converting every attribute to
// JSX camelCase. It references the CSS custom properties, so it re-themes with
// the page.
const DIAGRAM_SVG = `
<svg viewBox="0 0 900 210" xmlns="http://www.w3.org/2000/svg" style="width:100%; height:auto; display:block;" role="img" aria-label="Diagram of Agentic Flow: a PRD input passes through a Validate Agent, Design Agent, and Plan Agent in sequence, which also writes to a PostgreSQL run history store. Each agent connects through an MCP tool layer to Confluence, Jira, and Slack.">
  <defs>
    <marker id="arrow2" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0,0 L8,4 L0,8 z" fill="var(--muted)"></path>
    </marker>
  </defs>
  <rect x="8" y="39" width="76" height="38" rx="6" fill="none" stroke="var(--line)" stroke-width="1.3"></rect>
  <text x="46" y="62" text-anchor="middle" font-family="Inter" font-size="11" fill="var(--ink-soft)">PRD</text>
  <path d="M84,58 H124" fill="none" stroke="var(--line)" stroke-width="1.3" marker-end="url(#arrow2)"></path>
  <path class="flow-highlight" d="M84,58 H120" fill="none" stroke="var(--accent)" stroke-width="1.6"></path>
  <rect x="128" y="29" width="120" height="58" rx="7" fill="var(--accent-soft)" stroke="var(--accent-line)" stroke-width="1.3"></rect>
  <text x="188" y="53" text-anchor="middle" font-family="Inter" font-weight="600" font-size="11.5" fill="var(--ink)">Validate</text>
  <text x="188" y="69" text-anchor="middle" font-family="Inter" font-weight="600" font-size="11.5" fill="var(--ink)">Agent</text>
  <path d="M248,58 H288" fill="none" stroke="var(--line)" stroke-width="1.3" marker-end="url(#arrow2)"></path>
  <path class="flow-highlight" d="M248,58 H284" fill="none" stroke="var(--accent)" stroke-width="1.6"></path>
  <rect x="292" y="29" width="120" height="58" rx="7" fill="var(--accent-soft)" stroke="var(--accent-line)" stroke-width="1.3"></rect>
  <text x="352" y="53" text-anchor="middle" font-family="Inter" font-weight="600" font-size="11.5" fill="var(--ink)">Design</text>
  <text x="352" y="69" text-anchor="middle" font-family="Inter" font-weight="600" font-size="11.5" fill="var(--ink)">Agent</text>
  <path d="M412,58 H452" fill="none" stroke="var(--line)" stroke-width="1.3" marker-end="url(#arrow2)"></path>
  <path class="flow-highlight" d="M412,58 H448" fill="none" stroke="var(--accent)" stroke-width="1.6"></path>
  <rect x="456" y="29" width="120" height="58" rx="7" fill="var(--accent-soft)" stroke="var(--accent-line)" stroke-width="1.3"></rect>
  <text x="516" y="53" text-anchor="middle" font-family="Inter" font-weight="600" font-size="11.5" fill="var(--ink)">Plan</text>
  <text x="516" y="69" text-anchor="middle" font-family="Inter" font-weight="600" font-size="11.5" fill="var(--ink)">Agent</text>
  <path d="M576,58 H610" fill="none" stroke="var(--line)" stroke-width="1" stroke-dasharray="2 3" marker-end="url(#arrow2)"></path>
  <rect x="614" y="29" width="120" height="58" rx="7" fill="none" stroke="var(--line)" stroke-width="1"></rect>
  <text x="674" y="50" text-anchor="middle" font-family="Inter" font-size="10.5" fill="var(--ink-soft)">Run History</text>
  <text x="674" y="66" text-anchor="middle" font-family="JetBrains Mono" font-size="9" fill="var(--muted)">(Postgres)</text>
  <path d="M188,87 V115" fill="none" stroke="var(--line)" stroke-width="1.2"></path>
  <path d="M188,115 H516" fill="none" stroke="var(--line)" stroke-width="1.2"></path>
  <path d="M188,115 V129" fill="none" stroke="var(--line)" stroke-width="1.2" marker-end="url(#arrow2)"></path>
  <path d="M352,115 V129" fill="none" stroke="var(--line)" stroke-width="1.2" marker-end="url(#arrow2)"></path>
  <path d="M516,115 V129" fill="none" stroke="var(--line)" stroke-width="1.2" marker-end="url(#arrow2)"></path>
  <text x="352" y="109" text-anchor="middle" font-family="JetBrains Mono" font-size="9.5" fill="var(--muted)" letter-spacing="1">MCP TOOL LAYER</text>
  <rect x="128" y="133" width="120" height="36" rx="6" fill="none" stroke="var(--line)" stroke-width="1.2"></rect>
  <text x="188" y="155" text-anchor="middle" font-family="Inter" font-size="10.5" fill="var(--ink-soft)">Confluence</text>
  <rect x="292" y="133" width="120" height="36" rx="6" fill="none" stroke="var(--line)" stroke-width="1.2"></rect>
  <text x="352" y="155" text-anchor="middle" font-family="Inter" font-size="10.5" fill="var(--ink-soft)">Jira</text>
  <rect x="456" y="133" width="120" height="36" rx="6" fill="none" stroke="var(--line)" stroke-width="1.2"></rect>
  <text x="516" y="155" text-anchor="middle" font-family="Inter" font-size="10.5" fill="var(--ink-soft)">Slack</text>
</svg>`;

function TopNav() {
  const links = [
    ['About', '#about'],
    ['Stack', '#stack'],
    ['Project', '#project'],
    ['Experience', '#experience'],
    ['Contact', '#contact'],
  ];
  return (
    <nav className="topnav">
      <div className="topnav-inner">
        {links.map(([label, href]) => (
          <a key={href} href={href}>{label}</a>
        ))}
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <header className="hero" id="top">
      <div className="wrap hero-inner">
        <div className="photo-ring">
          <img className="photo" src={photo} alt="Shmuel Azrad" />
        </div>
        <div className="hero-text">
          <h1 className="name">Hi, I'm Shmuel Azrad</h1>
          <div className="role">Full-Stack Developer · Real-time systems &amp; AI agent orchestration</div>
          <p className="pitch">
            5+ years shipping production features end-to-end — from React interfaces to Node.js
            services on TechSee's Visual Agentic AI platform — now building multi-agent AI systems
            that automate real engineering workflows.
          </p>
          <div className="hero-cta">
            <a className="btn btn-primary" href="#contact">Get in touch</a>
            <a className="btn btn-ghost" href="https://www.linkedin.com/in/shmuel-azrad-6761941a4/" target="_blank" rel="noopener">LinkedIn</a>
          </div>
          <div className="contact-row">
            <a href="mailto:shmuel010@gmail.com">shmuel010@gmail.com</a>
            <span className="dot-sep">·</span>
            <span>Tel Aviv, Israel</span>
          </div>
        </div>
      </div>
    </header>
  );
}

function Summary() {
  return (
    <section className="sec" id="about">
      <div className="wrap">
        <h2 className="section-title">About me</h2>
        <div className="section-kicker">Summary</div>
        <p className="summary-text">
          Full-stack developer with over <strong>5 years of experience</strong> delivering
          end-to-end features in production environments, currently on the Live &amp; Sophie team
          at <strong>TechSee</strong>, building the self-service and AI assistant experiences
          within Sophie AI — TechSee's Visual Agentic AI platform for customer support. Used to
          working across a modular microservices architecture, collaborating closely with the AI
          team to ship features from idea to deployment in cloud-based environments — most recently
          by designing a multi-agent platform that automates parts of the software development
          lifecycle itself.
        </p>
      </div>
    </section>
  );
}

const STACK = [
  ['Languages', ['JavaScript', 'TypeScript', 'Node.js']],
  ['Frontend', ['React', 'Redux', 'HTML5', 'CSS3']],
  ['Data & Messaging', ['MongoDB', 'PostgreSQL', 'Redis', 'RabbitMQ']],
  ['Cloud & DevOps', ['AWS Lambda', 'EC2', 'S3', 'Docker', 'Jenkins']],
  ['AI & Agent Tooling', ['Claude', 'MCP', 'Cursor AI', 'Gemini']],
  ['Practice', ['Git', 'Jira', 'Agile/Scrum', 'OOP']],
];

function Stack() {
  return (
    <section className="sec" id="stack">
      <div className="wrap">
        <h2 className="section-title">Stack</h2>
        <div className="section-kicker">Tools I work with</div>
        <div className="stack-grid">
          {STACK.map(([group, pills]) => (
            <div className="stack-group" key={group}>
              <h3>{group}</h3>
              <div className="pill-row">
                {pills.map((p) => (
                  <span className="pill" key={p}>{p}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturedSystem() {
  return (
    <section className="sec" id="project">
      <div className="wrap">
        <h2 className="section-title">Featured System</h2>
        <div className="section-kicker">Built in collaboration with TechSee</div>
        <div className="box project-card">
          <div className="project-title">Agentic Flow</div>
          <div className="project-sub">AI-driven development automation platform</div>
          <p className="project-lede">
            Engineering teams lose real time translating requirements into architecture decisions and
            sprint plans across disconnected tools. Agentic Flow closes that gap with a chain of
            specialized Claude-powered agents that validate, design, and plan — reading from and
            writing back to the team's existing tools automatically.
          </p>

          <div className="diagram-card">
            <div dangerouslySetInnerHTML={{ __html: DIAGRAM_SVG }} />
            <div className="diagram-caption">Agent handoff sequence and tool integration layer</div>
          </div>

          <div className="mech-list">
            <div className="mech-item">
              <h4>Orchestration</h4>
              <p>A chain of specialized agents — validation, design, planning — each owns one stage and hands its output to the next.</p>
            </div>
            <div className="mech-item">
              <h4>Tool integration</h4>
              <p>MCP exposes Confluence, Jira, and Slack as callable tools, so agents read and write directly where the team already works.</p>
            </div>
            <div className="mech-item">
              <h4>Persistence</h4>
              <p>PostgreSQL stores run history and state, so later stages can pick up full context from earlier ones.</p>
            </div>
          </div>

          <div className="stack-line">STACK — <span>Node.js · TypeScript · MCP · PostgreSQL · Claude (Anthropic)</span></div>
        </div>
      </div>
    </section>
  );
}

function Experience() {
  return (
    <section className="sec" id="experience">
      <div className="wrap">
        <h2 className="section-title">Experience</h2>
        <div className="section-kicker">Where I've worked</div>

        <div className="box job">
          <div className="job-top">
            <div className="job-title">Full Stack Developer — TechSee</div>
            <div className="job-meta">Herzliya · Live &amp; Sophie Team · 2022 — Present</div>
          </div>
          <ul>
            <li>Built React/Redux features across the <strong>self-service</strong> and <strong>AI assistant (copilot)</strong> apps within Sophie AI, TechSee's Visual Agentic AI platform.</li>
            <li>Collaborated closely with the <strong>AI team</strong> to integrate AI-driven capabilities into the self-service and assistant experiences.</li>
            <li>Worked within a modular monorepo on a real-time Node.js/Hapi backend (Socket.io + Redis, MongoDB, RabbitMQ) and AWS infrastructure (Lambda, EC2, S3).</li>
            <li>Designed and built Agentic Flow — see the Featured System above.</li>
          </ul>
        </div>

        <div className="facts-grid">
          <div className="fact">
            <div className="fact-label">Education</div>
            <div className="fact-value"><strong>B.Sc, Computer Science</strong>Holon Institute of Technology (HIT) · 2019 — 2022</div>
          </div>
          <div className="fact">
            <div className="fact-label">Military service</div>
            <div className="fact-value"><strong>Squad Commander, Kfir Brigade</strong>IDF · 2015 — 2018 · commanded 30+ soldiers · reserve service 2023 — 2025</div>
          </div>
          <div className="fact">
            <div className="fact-label">Languages</div>
            <div className="fact-value"><strong>Hebrew — Native</strong>English — Fluent</div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="wrap-narrow">
        <h2>Let's talk.</h2>
        <p>Open to full-stack roles — happy to walk through Agentic Flow or anything else above in more depth.</p>
        <div className="footer-links">
          <a className="btn btn-primary" href="mailto:shmuel010@gmail.com">Email me</a>
          <a className="btn btn-ghost" href="https://www.linkedin.com/in/shmuel-azrad-6761941a4/" target="_blank" rel="noopener">LinkedIn</a>
        </div>
      </div>
    </footer>
  );
}

export default function Portfolio() {
  return (
    <>
      <TopNav />
      <Hero />
      <Summary />
      <Stack />
      <FeaturedSystem />
      <Experience />
      <Footer />
    </>
  );
}
