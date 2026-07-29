import { motion } from 'motion/react';
import { Link } from 'react-router';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center space-y-4"
      >
        <motion.h1
          initial={{ y: -20 }}
          animate={{ y: 0 }}
          className="text-9xl font-bold text-[#4f46e5]"
        >
          404
        </motion.h1>
        <h2 className="text-2xl font-semibold text-slate-700">Page Not Found</h2>
        <p className="text-slate-600 max-w-md">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          to="/"
          className="inline-block mt-6 px-6 py-3 bg-[#4f46e5] text-white rounded-lg font-medium hover:scale-105 transition-transform"
        >
          Back to Dashboard
        </Link>
      </motion.div>
    </div>
  );
}
