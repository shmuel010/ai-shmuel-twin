import Portfolio from './portfolio/Portfolio';
import TwinLauncher from './TwinLauncher';

// ─── Shmuel Azrad — portfolio + AI twin ──────────────────────────────
// The portfolio is the landing page; the AI twin rides along as a floating
// launcher (bottom-right). D-ID renders the face + voice; our /api/ask backend
// is the brain. See PORTFOLIO-AI-AVATAR-PLAN.md for the full architecture.
// ─────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <>
      <Portfolio />
      <TwinLauncher />
    </>
  );
}
