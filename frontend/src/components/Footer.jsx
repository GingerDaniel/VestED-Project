import { motion } from "framer-motion";
import { Github, Twitter, Linkedin } from "lucide-react";
import FooterLogo from "../assets/logoFooter.svg";

export default function Footer() {
  return (
    <footer className="w-full bg-footer text-footerTextLink mt-auto bottom-0 left-0">
      <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col items-center gap-12">

        {/* Row 1 — Logo + Slogan */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="text-center w-full flex flex-col items-center"
        >
          <motion.img
            src={FooterLogo}
            alt="VestED Logo"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="h-20 cursor-pointer" // increased size
          />
          <p className="mt-2 text-gray-400">
            Funding Futures<br></br> Empowering Education Through Web3 Crowdfunding
          </p>
        </motion.div>

        {/* Row 2 — Links */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full text-center justify-items-center"
        >
          <div className="flex flex-col items-center">
            <h2 className="font-semibold text-white mb-3">Explore</h2>
            <ul className="space-y-2">
              <li><a href="/" className="transition-colors hover:text-accentColor">Home</a></li>
              <li><a href="/campaigns" className="transition-colors hover:text-accentColor">Campaigns</a></li>
              <li><a href="/about" className="transition-colors hover:text-accentColor">About Us</a></li>
            </ul>
          </div>

          <div className="flex flex-col items-center">
            <h2 className="font-semibold text-white mb-3">Support</h2>
            <ul className="space-y-2">
              <li><a href="/contact" className="transition-colors hover:text-accentColor">Contact</a></li>
              <li><a href="#" className="hover:text-accentColor">FAQs</a></li>
              <li><a href="#" className="hover:text-accentColor">Help Center</a></li>
            </ul>
          </div>

          <div className="flex flex-col items-center">
            <h2 className="font-semibold text-white mb-3">Legal</h2>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-accentColor">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-accentColor">Terms of Service</a></li>
              <li><a href="#" className="hover:text-accentColor">Disclaimer</a></li>
            </ul>
          </div>
        </motion.div>

        {/* Row 3 — Copyright + Socials */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="border-t border-gray-700 pt-6 flex flex-col md:flex-row items-center justify-between w-full"
        >
          <p className="text-gray-400 text-center md:text-left flex-1">
            Powered by{" "}
            <span className="text-accentColor font-semibold">
              © Web3SAILORS 2025
            </span>
          </p>

          <div className="flex gap-6 mt-4 md:mt-0">
            {[
              { icon: <Github size={22} />, href: "https://github.com/" },
              { icon: <Twitter size={22} />, href: "https://twitter.com/" },
              { icon: <Linkedin size={22} />, href: "https://linkedin.com/" },
            ].map((social, i) => (
              <motion.a
                key={i}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.2, rotate: 5, color: "#32cd32" }}
                whileTap={{ scale: 0.9 }}
                className="text-gray-400 hover:text-accentColor transition-colors"
              >
                {social.icon}
              </motion.a>
            ))}
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
