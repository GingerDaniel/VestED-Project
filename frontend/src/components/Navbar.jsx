import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { SunIcon, MoonIcon, MenuIcon, XIcon, Shield } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { useContractContext } from "../context/ContractContext";
import { useContract } from "../hooks/useContract";

// Logos
import myLogo from "../assets/logoNav.svg";
import FooterLogo from "../assets/logoFooter.svg";

export default function Navbar() {
  const location = useLocation();
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const { account, connectWallet, disconnectWallet } = useContractContext();
  const { contract } = useContract();

  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Dark/Light Toggle
  const toggleDark = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle("dark");
  };

  // Copy Address
  const copyAddress = () => {
    if (account) {
      navigator.clipboard.writeText(account);
      // You could add a toast notification here
    }
  };

  // Helper function to check if a path is active
  const isActiveLink = (path) => {
    if (path === "/" && location.pathname === "/") return true;
    if (path !== "/" && location.pathname.startsWith(path)) return true;
    return false;
  };

  // Check if user is admin
  useEffect(() => {
    const checkAdminStatus = async () => {
      if (contract && account) {
        try {
          const adminStatus = await contract.isAdmin(account);
          setIsAdmin(adminStatus);
        } catch (err) {
          console.error("Error checking admin status:", err);
          setIsAdmin(false);
        }
      }
    };
    checkAdminStatus();
  }, [contract, account]);

  // Desktop Menu items (Auth/Register removed from main menu)
  const menuItems = [
    { name: "Home", path: "/" },
    { name: "Campaigns", path: "/campaigns" },
    { name: "Donate", path: "/donate" },
    { name: "About", path: "/about" },
    { name: "Pricing", path: "/pricing" },
  ];

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-transparent backdrop-blur-md border-b border-white/10 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
        {/* Logo */}
        <Link to="/">
          <motion.img
            src={darkMode ? FooterLogo : myLogo}
            alt="VestED Logo"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="h-16 cursor-pointer"
          />
        </Link>

        {/* Desktop Menu */}
        <ul className="hidden md:flex gap-10 text-lg font-medium">
          {menuItems.map((item, i) => {
            const isActive = isActiveLink(item.path);
            return (
              <motion.li
                key={i}
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className={`cursor-pointer transition-colors duration-300 ${
                  isActive 
                    ? "text-accentColor font-bold border-b-2 border-accentColor" 
                    : "text-textcol hover:text-accentColor dark:text-DarkThemTextColor dark:hover:text-accentColor"
                }`}
              >
                <Link to={item.path}>{item.name}</Link>
              </motion.li>
            );
          })}
        </ul>

        {/* Right Section */}
        <div className="flex items-center gap-4 relative">
          {account ? (
            <div className="relative">
              {/* Wallet Badge */}
              <div
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 cursor-pointer px-3 py-2 bg-accentColor text-white rounded-2xl hover:bg-darkAccentColor transition"
              >
                <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-white font-bold">
                  {account.slice(2, 4).toUpperCase()}
                </div>
                <span className="font-semibold">
                  {`${account.slice(0, 6)}...${account.slice(-4)}`}
                </span>
              </div>

              {/* Wallet Dropdown */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-gray-900 shadow-xl rounded-xl p-4 z-50">
                  <div className="flex items-center gap-3 pb-3 border-b border-gray-200 dark:border-gray-700">
                    <div className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center text-white font-bold text-lg">
                      {account.slice(2, 4).toUpperCase()}
                    </div>
                    <div>
                      <span className="block font-semibold text-gray-900 dark:text-gray-100">
                        Wallet Connected
                      </span>
                      <span
                        onClick={copyAddress}
                        className="text-xs text-gray-500 dark:text-gray-400 cursor-pointer hover:text-accentColor"
                      >
                        {account.slice(0, 10)}...{account.slice(-6)}
                      </span>
                    </div>
                  </div>

                  {/* Dashboard Link */}
                  <Link
                    to="/dashboard"
                    className="block mt-3 px-3 py-2 rounded-lg bg-accentColor text-white font-semibold text-sm hover:bg-darkAccentColor transition"
                    onClick={() => setDropdownOpen(false)}
                  >
                    Dashboard
                  </Link>

                  {/* Register Link */}
                  <Link
                    to="/auth"
                    className="block mt-2 px-3 py-2 rounded-lg bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition"
                    onClick={() => setDropdownOpen(false)}
                  >
                    Register
                  </Link>

                  {/* Admin Panel Link - Only show to admins */}
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="flex items-center gap-2 mt-2 px-3 py-2 rounded-lg bg-red-600 text-white font-semibold text-sm hover:bg-red-700 transition"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <Shield size={16} />
                      Admin Panel
                    </Link>
                  )}

                  {/* Wallet Address */}
                  <div className="mt-3 space-y-2 text-sm">
                    <span className="block text-gray-600 dark:text-gray-300">
                      📍 Address: <strong>{account.slice(0, 6)}...{account.slice(-4)}</strong>
                    </span>
                  </div>

                  {/* Disconnect */}
                  <button
                    onClick={disconnectWallet}
                    className="mt-3 w-full py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-sm"
                  >
                    Disconnect
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/auth"
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-2 font-semibold transition"
            >
              Register
            </Link>
          )}

          {/* Dark/Light Toggle */}
          <button
            onClick={toggleDark}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-300"
          >
            {darkMode ? <SunIcon size={22} /> : <MoonIcon size={22} />}
          </button>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-300"
            onClick={() => setMobileMenu(!mobileMenu)}
          >
            {mobileMenu ? <XIcon size={26} /> : <MenuIcon size={26} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenu && (
          <motion.ul
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="md:hidden flex flex-col gap-6 bg-white dark:bg-DarkThemBg p-6 text-lg shadow-lg border-t border-gray-200 dark:border-gray-700"
          >
            {menuItems.map((item, i) => {
              const isActive = isActiveLink(item.path);
              return (
                <li
                  key={i}
                  className={`cursor-pointer transition-colors duration-300 ${
                    isActive 
                      ? "text-accentColor font-bold" 
                      : "text-textcol hover:text-accentColor dark:text-DarkThemTextColor dark:hover:text-accentColor"
                  }`}
                  onClick={() => setMobileMenu(false)}
                >
                  <Link to={item.path}>{item.name}</Link>
                </li>
              );
            })}
            
            {/* Register item - only show when not logged in */}
            {!account && (
              <li
                className="cursor-pointer transition-colors duration-300 text-textcol hover:text-accentColor dark:text-DarkThemTextColor dark:hover:text-accentColor"
                onClick={() => setMobileMenu(false)}
              >
                <Link to="/auth">Register</Link>
              </li>
            )}
          </motion.ul>
        )}
      </AnimatePresence>
    </nav>
  );
}
