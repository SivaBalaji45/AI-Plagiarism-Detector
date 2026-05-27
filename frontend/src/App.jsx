import { Routes, Route, NavLink } from 'react-router-dom';
import { ShieldCheck, BookOpen, LayoutDashboard } from 'lucide-react';
import HomePage from './pages/HomePage';
import CorpusPage from './pages/CorpusPage';

const NAV = [
  { to: '/',       label: 'Detector',  Icon: ShieldCheck },
  { to: '/corpus', label: 'Corpus',    Icon: BookOpen },
];

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-50 bg-gray-950/90 backdrop-blur border-b border-gray-800">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <span className="font-bold text-lg tracking-tight">PlagiaCheck</span>
            <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-mono">
              AI
            </span>
          </div>
          <div className="flex items-center gap-1">
            {NAV.map(({ to, label, Icon }) => (
              <NavLink
                key={to}
                to={to}
                end
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {label}
              </NavLink>
            ))}
          </div>
        </div>
      </nav>

      {/* ── Main content ── */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">
        <Routes>
          <Route path="/"       element={<HomePage />} />
          <Route path="/corpus" element={<CorpusPage />} />
        </Routes>
      </main>

      <footer className="text-center text-xs text-gray-600 py-4 border-t border-gray-800">
        PlagiaCheck — AI Plagiarism Detection System &nbsp;·&nbsp; Built with React + Node.js
      </footer>
    </div>
  );
}
