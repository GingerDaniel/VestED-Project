import React, { useState } from "react";
import { motion } from "framer-motion";
import { Shield, FileText, Eye, Lock } from "lucide-react";

const Legal = () => {
  const [activeTab, setActiveTab] = useState("terms");

  const tabs = [
    { id: "terms", label: "Terms of Service", icon: <FileText size={20} /> },
    { id: "privacy", label: "Privacy Policy", icon: <Shield size={20} /> },
    { id: "disclaimer", label: "Disclaimer", icon: <Eye size={20} /> }
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 py-12">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-4">
            Legal Information
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Important terms, policies, and disclaimers for using VestED
          </p>
        </motion.div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          <div className="space-y-8">
            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Terms of Service</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                By using VestED, you agree to our terms of service and understand the risks involved with blockchain transactions.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Privacy Policy</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                We collect minimal personal data and respect your privacy. Blockchain transactions are public by design.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Risk Disclaimer</h2>
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-6">
                <div className="flex items-start gap-3">
                  <Lock className="text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-1" size={20} />
                  <div>
                    <h3 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">Important Notice</h3>
                    <p className="text-yellow-700 dark:text-yellow-300 text-sm">
                      Cryptocurrency and blockchain involve significant risk. Only donate what you can afford to lose.
                      Transactions are irreversible once confirmed on the blockchain.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mt-12 text-center"
        >
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Questions about our terms or policies?
          </p>
          <button className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-semibold">
            Contact Legal Team
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default Legal;
