import React from "react";
import { motion } from "framer-motion";
import { Home, Search, ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center px-4">
      <div className="max-w-2xl mx-auto text-center">
        {/* Animated 404 */}
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
          className="mb-8"
        >
          <div className="relative">
            <h1 className="text-9xl font-black text-gray-200 dark:text-gray-700 select-none">
              404
            </h1>
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
            >
              <div className="w-24 h-24 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                <Search className="text-green-600 dark:text-green-400" size={40} />
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="space-y-6"
        >
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
            Oops! Page Not Found
          </h2>
          
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-lg mx-auto">
            The page you're looking for seems to have vanished into the blockchain. 
            Don't worry, even the best explorers get lost sometimes!
          </p>

          {/* Fun messages */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg max-w-md mx-auto"
          >
            <div className="flex items-center gap-3 text-blue-600 dark:text-blue-400 mb-3">
              <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                <span className="text-sm font-bold">💡</span>
              </div>
              <span className="font-semibold">Did you know?</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              While you're here, over 1,000 students have successfully funded their 
              education dreams through VestED's transparent blockchain platform!
            </p>
          </motion.div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-semibold"
            >
              <ArrowLeft size={16} />
              Go Back
            </button>
            
            <Link
              to="/"
              className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-semibold"
            >
              <Home size={16} />
              Go Home
            </Link>
            
            <Link
              to="/campaigns"
              className="flex items-center justify-center gap-2 px-6 py-3 border border-green-600 text-green-600 rounded-xl hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors font-semibold"
            >
              <Search size={16} />
              Explore Campaigns
            </Link>
          </div>
        </motion.div>

        {/* Footer message */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1 }}
          className="text-sm text-gray-500 dark:text-gray-400 mt-12"
        >
          Lost? Our <Link to="/" className="text-green-600 hover:text-green-700 underline">homepage</Link> is always a good place to start.
        </motion.p>
      </div>
    </div>
  );
};

export default NotFound;
