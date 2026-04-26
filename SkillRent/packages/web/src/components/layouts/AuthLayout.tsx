import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export const AuthLayout = () => (
  <div className="min-h-screen grid md:grid-cols-2 bg-background">
    {/* Left panel — branding */}
    <div className="hidden md:flex flex-col items-center justify-center bg-primary px-12 relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 80%, #FFD600 0%, transparent 50%), radial-gradient(circle at 80% 20%, #A78BFA 0%, transparent 50%)' }} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 text-center max-w-sm"
      >
        <img src="/assets/logo/logo-full-white.svg" alt="Skill Rent" className="h-10 mx-auto mb-8" />
        <h1 className="text-3xl font-bold text-white leading-tight">
          Your skills.<br />Your time.<br />Your price.
        </h1>
        <p className="mt-4 text-white/70 text-base">
          Connect with people who need your skills — right in your neighborhood.
        </p>

        <div className="mt-10 grid grid-cols-3 gap-4 text-center">
          {[
            { value: '50K+', label: 'Skillees' },
            { value: '200K+', label: 'Missions' },
            { value: '4.9', label: 'Avg Rating' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white/10 rounded-lg p-3">
              <p className="text-xl font-bold text-white">{stat.value}</p>
              <p className="text-xs text-white/60 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>

    {/* Right panel — form */}
    <div className="flex flex-col items-center justify-center px-6 py-12">
      {/* Mobile logo */}
      <Link to="/" className="md:hidden mb-8">
        <img src="/assets/logo/logo-full-primary.svg" alt="Skill Rent" className="h-8" />
      </Link>

      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-sm"
      >
        <Outlet />
      </motion.div>
    </div>
  </div>
);
