import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import './App.css';

// context
import { ContractProvider } from "./context/ContractContext";

// components
import Navbar from "./components/Navbar";
import Footer from './components/Footer';
import AdminPanel from './components/AdminPanel';
import ContractTest from './components/ContractTest';

// pages
import Home from "./pages/Home";
import Campaigns from "./pages/Campaigns";
import Create from "./pages/CreateCampaign";
import CampaignDetails from "./pages/CampaignDetails";
import CreateCampaign from "./pages/CreateCampaign";
import Donate from "./pages/Donate";
import Dashboard from "./pages/Dashboard";
import Auth from "./pages/Auth";
import About from "./pages/About";
import Pricing from "./pages/Pricing";
import Legal from "./pages/Legal";
import NotFound from "./pages/NotFound";

function App() {
  
  return (
   <ContractProvider>   {/* ✅ only one return */}
      <Router>
        <div className="flex flex-col min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
          {/* Navbar always visible */}
          <Navbar />

          {/* Main content expands */}
          <main className="flex-grow pt-24">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/campaigns" element={<Campaigns />} />
              <Route path="/create" element={<CreateCampaign />} />
              <Route path="/campaign/:id" element={<CampaignDetails />} />
              <Route path="/donate" element={<Donate />} />
              <Route path="/donate/:id" element={<Donate />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/about" element={<About />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/legal" element={<Legal />} />
              <Route path="/admin" element={<AdminPanel />} />
              <Route path="/test" element={<ContractTest />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>

          {/* Sticky Footer */}
          <Footer />
        </div>
      </Router>
    </ContractProvider>
  );
}

export default App;
