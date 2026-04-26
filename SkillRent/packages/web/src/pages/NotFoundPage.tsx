import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
      className="min-h-screen flex items-center justify-center bg-background dark:bg-background-dark p-6">
      <div className="text-center max-w-md">
        <div className="text-8xl font-bold text-primary/20 dark:text-primary/10 mb-4">404</div>
        <h1 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark mb-2">Page not found</h1>
        <p className="text-text-secondary dark:text-text-secondary-dark mb-8">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link to="/dashboard" className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold transition-colors">
            <Home className="w-5 h-5" />Go Home
          </Link>
          <button onClick={() => window.history.back()} className="flex items-center gap-2 px-6 py-3 rounded-xl border border-border dark:border-border-dark text-text-secondary hover:bg-surface-2 transition-colors">
            <ArrowLeft className="w-5 h-5" />Go Back
          </button>
        </div>
      </div>
    </motion.div>
  );
}
