import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaBullhorn, FaShareAlt, FaCoins, FaUsers, FaGlobe, FaHandshake } from "react-icons/fa";
import { GiPayMoney } from "react-icons/gi";
import { GiReceiveMoney } from "react-icons/gi";
import { Calendar, Target, TrendingUp, Users as UsersIcon } from "lucide-react";
import heroIllustration from "../assets/heroIllustration.png";
import homeStarCampaign from "../assets/homeStartCampaign.png";
import { useContract } from "../hooks/useContract";
import { useContractContext } from "../context/ContractContext";
import Dashboard from "./Dashboard";

// Featured Campaigns Component
function FeaturedCampaigns() {
  const [featuredCampaigns, setFeaturedCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const { getAllCampaigns } = useContract();

  useEffect(() => {
    const fetchFeaturedCampaigns = async () => {
      try {
        setLoading(true);
        const campaigns = await getAllCampaigns(1, 10); // Get more campaigns to choose from
        
        // Sort campaigns by funding progress and amount raised to get top campaigns
        const sortedCampaigns = campaigns
          .filter(campaign => campaign.status === 0) // Only active campaigns
          .sort((a, b) => {
            // Sort by percentage funded first, then by amount raised
            const aProgress = (a.amountRaised / a.goal) * 100;
            const bProgress = (b.amountRaised / b.goal) * 100;
            if (Math.abs(bProgress - aProgress) > 5) {
              return bProgress - aProgress;
            }
            return b.amountRaised - a.amountRaised;
          })
          .slice(0, 3); // Get top 3
        
        setFeaturedCampaigns(sortedCampaigns);
      } catch (error) {
        console.error('Error fetching featured campaigns:', error);
        setFeaturedCampaigns([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedCampaigns();
  }, [getAllCampaigns]);

  // Calculate progress percentage
  const getProgressPercentage = (campaign) => {
    return Math.min((campaign.amountRaised / campaign.goal) * 100, 100);
  };

  // Get days left
  const getDaysLeft = (deadline) => {
    const now = Date.now() / 1000;
    const timeLeft = deadline - now;
    const daysLeft = Math.ceil(timeLeft / (24 * 60 * 60));
    return Math.max(0, daysLeft);
  };

  if (loading) {
    return (
      <section className="w-full py-20 px-6 bg-white dark:bg-gray-800">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-4xl font-title font-bold mb-10">Featured Campaigns</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[1, 2, 3].map((id) => (
              <div key={id} className="p-6 rounded-2xl shadow-md bg-white dark:bg-gray-800 animate-pulse">
                <div className="w-full h-48 bg-gray-200 dark:bg-gray-700 rounded-lg mb-4"></div>
                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                <div className="flex justify-between text-sm">
                  <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full py-20 px-6 bg-white dark:bg-gray-800">
      <div className="max-w-6xl mx-auto text-center">
        <h2 className="text-4xl font-title font-bold mb-10">Featured Campaigns</h2>
        
        {featuredCampaigns.length > 0 ? (
          <>
            <div className="grid md:grid-cols-3 gap-8">
              {featuredCampaigns.map((campaign, index) => {
                const progressPercentage = getProgressPercentage(campaign);
                const daysLeft = getDaysLeft(campaign.deadline);
                
                return (
                  <motion.div 
                    key={campaign.id} 
                    whileHover={{ scale: 1.03, y: -5 }}
                    className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg overflow-hidden border border-gray-100 dark:border-gray-700"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    {/* Campaign Image */}
                    <div className="aspect-video relative overflow-hidden">
                      <img
                        src={campaign.image}
                        alt={campaign.title}
                        className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/400x240?text=Campaign+Image';
                        }}
                      />
                      {/* Progress Badge */}
                      <div className="absolute top-3 right-3 bg-green-600 text-white px-2 py-1 rounded-full text-xs font-semibold">
                        {progressPercentage.toFixed(0)}% funded
                      </div>
                    </div>

                    <div className="p-6">
                      {/* Title */}
                      <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2 line-clamp-2">
                        {campaign.title}
                      </h3>
                      
                      {/* Story Preview */}
                      <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3">
                        {campaign.story}
                      </p>

                      {/* Progress Bar */}
                      <div className="mb-4">
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-2">
                          <div
                            className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${progressPercentage}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                          <span>{campaign.amountRaised.toFixed(4)} ETH raised</span>
                          <span>Goal: {campaign.goal.toFixed(2)} ETH</span>
                        </div>
                      </div>

                      {/* Campaign Stats */}
                      <div className="flex justify-between items-center mb-4 text-sm text-gray-600 dark:text-gray-400">
                        <div className="flex items-center gap-1">
                          <UsersIcon className="w-4 h-4" />
                          <span>{campaign.donorCount} supporters</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>{daysLeft} days left</span>
                        </div>
                      </div>

                      {/* View Campaign Button */}
                      <Link 
                        to={`/campaigns/${campaign.id}`}
                        className="block w-full text-center px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold rounded-lg hover:from-green-600 hover:to-green-700 transition-all transform hover:scale-105"
                      >
                        View Campaign
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </div>
            
            <Link 
              to="/campaigns"
              className="inline-block mt-8 px-6 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition transform hover:scale-105"
            >
              View All Campaigns
            </Link>
          </>
        ) : (
          <div className="text-center py-12">
            <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
              No Featured Campaigns Yet
            </h3>
            <p className="text-gray-500 dark:text-gray-500 mb-6">
              Be the first to create a campaign and get featured!
            </p>
            <Link 
              to="/create-campaign"
              className="inline-block px-6 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition"
            >
              Start a Campaign
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

// Homepage component (shown when wallet is not connected)
function HomePage() {
  return (
    <div className="w-full flex flex-col">

      {/* Hero Section */}
      <section className="w-full min-h-[90vh] flex flex-col justify-center items-center text-center pb-5 px-6 bg-gradient-to-b from-white to-green-200 dark:from-gray-900 dark:to-gray800">
        {/* Animated Heading */}
        <motion.h1 
          initial={{ opacity: 0, y: -30 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 1 }}
          className="text-5xl md:text-5xl font-black text-gray-900 dark:text-white leading-tight pt-8 pt-sm-4"
        >
          Welcome to Vest<span className="text-green-600">ED</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          transition={{ delay: 0.5, duration: 1 }}
          className="mt-6 max-w-2xl text-lg text-gray-600 dark:text-gray-300 font-body"
        >
          A decentralized crowdfunding platform helping students & schools get
          the support they need through transparent blockchain funding.
        </motion.p>

        {/* Buttons */}
        <div className="mt-4 flex gap-4">
          <Link to={"/auth"} className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition">
            Get Started
          </Link>
          <Link to={"/about"} className="px-6 py-3 border border-green-600 text-green-600 rounded-xl hover:bg-green-50 dark:hover:bg-gray-700 transition">
            Read More
          </Link>
        </div>

        {/* Animated Image */}
        <motion.img
          src={heroIllustration} 
          alt="Hero Illustration"
          className="mt-6 w-[30vw] max-w-2xl"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
        />
      </section>

    {/* How It Works */}
<section className="w-full py-32 px-6 md:px-12 bg-white dark:bg-gray-800">
  <div className="max-w-6xl mx-auto text-center">
    <h2 className="text-4xl font-extrabold mb-12 py-8  font-title ">How It Works</h2>
    <div className="grid md:grid-cols-3 gap-10">
      {/* Card 1 */}
      <motion.div
        whileHover={{ y: -10, boxShadow: "0px 10px 30px rgba(76, 166, 38, 0.3)" }}
        className="relative p-20 rounded-3xl shadow-lg bg-lightgray dark:bg-gray-900 transition-all overflow-hidden"
      >
        <span className="absolute top-4 left-6 text-6xl font-extrabold text-gray-500 dark:text-gray-700 select-none">01</span>
        <div className="relative flex justify-center mb-6">
          <div className="absolute w-20 h-20 rounded-full bg-gradient-to-r from-green-400 to-emerald-600 blur-2xl animate-pulse"></div>
          <FaBullhorn className="relative text-accentColor text-5xl z-10" />
        </div>
        <h3 className="text-2xl font-bold mb-4">Start</h3>
        <p className="text-gray-600 font-semibold dark:text-gray-300">
          Create your campaign and share your story with the world.
        </p>
      </motion.div>

      {/* Card 2 */}
      <motion.div
        whileHover={{ y: -10, boxShadow: "0px 10px 30px rgba(76, 166, 38, 0.3)" }}
        className="relative p-20 rounded-3xl shadow-lg bg-cardBg dark:bg-gray-900 transition-all overflow-hidden"
      >
        <span className="absolute top-4 left-6 text-6xl font-extrabold text-gray-500 dark:text-gray-700 select-none">02</span>
        <div className="relative flex justify-center mb-6">
          <div className="absolute w-20 h-20 rounded-full bg-gradient-to-r from-green-400 to-emerald-600 blur-2xl animate-pulse"></div>
          <FaShareAlt className="relative text-accentColor text-5xl z-10" />
        </div>
        <h3 className="text-2xl font-bold mb-4">Share</h3>
        <p className="text-gray-600 font-semibold dark:text-gray-300">
          Spread the word across social platforms and networks.
        </p>
        
      </motion.div>

      {/* Card 3 */}
      <motion.div
        whileHover={{ y: -10, boxShadow: "0px 10px 30px rgba(76, 166, 38, 0.3)" }}
        className="relative p-20 rounded-3xl shadow-lg bg-cardBg dark:bg-gray-900 transition-all overflow-hidden"
      >
        <span className="absolute top-4 left-6 text-6xl font-extrabold text-gray-500 dark:text-gray-700 select-none">03</span>
        <div className="relative flex justify-center mb-6">
          <div className="absolute w-20 h-20 rounded-full bg-gradient-to-r from-green-400 to-emerald-600 blur-2xl animate-pulse"></div>
          <FaCoins className="relative text-accentColor text-5xl z-10" />
        </div>
        <h3 className="text-2xl font-bold mb-4">Get Funded</h3>
        <p className="text-gray-600 font-semibold dark:text-gray-300">
          Receive transparent support directly from your backers.
        </p>
     
      </motion.div>
    </div>
  </div>
</section>


{/* Start a Campaign */}
  <section className="w-full py-20 px-12 bg-gray-50 dark:bg-gray-900">
  <div className="max-w-6xl mx-auto">
    <h2 className="text-4xl font-title font-extrabold text-center mb-6 ">
      Empowering Education, One Contribution at a Time!<br></br> Start Your Education Campaign Today!
    </h2>
    <p className="text-2xl text-center font-body font-semibold text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-14">
      Launch your vision with clarity, transparency, and community support.<br></br>
    </p>

    <div className="grid md:grid-cols-2 gap-16 items-center">
      
      {/* Icon Cards */}
      <div className="space-y-16">
        {[
          { icon: <FaUsers />, title: "Build Support", text: "Unite classmates, teachers, and communities behind your cause." },
          { icon: <FaGlobe />, title: "Reach Globally", text: "Share your vision beyond borders and inspire change worldwide." },
          { icon: <FaHandshake />, title: "Secure Funding", text: "Receive transparent blockchain donations for real impact." }
        ].map((item, i) => (
          <motion.div
            key={i}
            whileHover={{ scale: 1.03, y: -2 }}
            className="flex items-start gap-6 bg-white/10 dark:bg-gray-800/40 p-6 rounded-2xl shadow-md backdrop-blur-md border border-white/20 transition-all"
          >
            {/* Icon */}
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-r from-accentColor to-emerald-400 text-white text-2xl shadow-lg">
              {item.icon}
            </div>
            
            {/* Content */}
            <div>
              <h3 className="text-xl font-bold">{item.title}</h3>
              <p className="mt-2 font-semibold text-gray-600 dark:text-gray-300 leading-relaxed">{item.text}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Right Column - Clean Image */}
      <motion.img
        src={homeStarCampaign}
        alt="Start Campaign"
        className="w-full rounded-xl "
        initial={{ opacity: 0, x: 50 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 1 }}
      />
    </div>
  </div>
</section>




      {/* Featured Campaigns */}
      <FeaturedCampaigns />

      {/* Be a Fundraiser / Donor */}
      <section className="w-full min-h-[80vh] grid md:grid-cols-2">
        {/* Fundraiser */}
        <div className="flex flex-col items-center justify-center text-center py-20 px-6 bg-green-600 text-white">
          <GiReceiveMoney className="text-8xl mb-4" />
          <h3 className="text-3xl font-bold mb-2">Be a Fundraiser</h3>
          <p className="mb-6 text-2xl max-w-md">Register and launch your campaign to gather funds for your education or cause.</p>
          <Link to={"/auth"} className="px-6 py-3 bg-white text-green-600 rounded-xl">Get Started</Link>
        </div>
        {/* Donor */}
        <div className="flex flex-col items-center justify-center text-center py-20 px-6 bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white">
          <GiPayMoney className="text-8xl mb-4 text-green-600" />
          <h3 className="text-3xl font-bold mb-2">Be a Donor</h3>
          <p className="mb-6 max-w-md text-2xl">Support students and schools transparently with blockchain donations.</p>
          <Link to={"/campaigns"} className="px-6 py-3 bg-green-600 text-white rounded-xl">Donate Now</Link>
        </div>
      </section>

      {/* Final Call to Action */}
      {/* <section className="w-full py-20 bg-green-700 text-white text-center relative overflow-hidden">
        <motion.div 
          className="max-w-3xl mx-auto"
          initial={{ scale: 0.8, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1 }}
        >
          <h3 className="text-2xl mb-4">We’ve got you covered.</h3>
          <h2 className="text-4xl font-bold mb-6">VestED</h2>
          <p className="mb-6">
            VestED is a trusted web3 online fundraising platform for students and schools.
            With simple pricing and a team of Trust & Safety experts, you can raise money
            or make a donation with peace of mind.
          </p>
          <button className="px-8 py-4 bg-white text-green-700 font-semibold rounded-xl hover:bg-gray-100 transition">
            Start Your VestED Now
          </button>
        </motion.div>
      </section> */}

    </div>
  );
}

// Main Home component with conditional rendering
export default function Home() {
  const { account, loading } = useContractContext();

  // Show loading spinner while checking wallet connection
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        <p className="ml-4 text-lg text-gray-600 dark:text-gray-400">Loading...</p>
      </div>
    );
  }

  // If wallet is connected, show Dashboard
  if (account) {
    return <Dashboard />;
  }

  // If wallet is not connected, show Homepage
  return <HomePage />;
}
