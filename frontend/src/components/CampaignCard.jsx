// src/components/CampaignCard.jsx
import React from "react";
import { Link } from "react-router-dom";

const CampaignCard = ({ campaign }) => {
  const deadlineDate = new Date(campaign.deadline * 1000).toLocaleDateString();

  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition duration-300">
      <img
        src={campaign.image || "/placeholder.png"}
        alt={campaign.title}
        className="w-full h-48 object-cover"
      />

      <div className="p-4">
        {/* Title */}
        <h2 className="text-lg font-semibold mb-1 line-clamp-1">
          {campaign.title}
        </h2>

        {/* Party / Creator */}
        <p className="text-sm text-gray-500 mb-2">
          By {campaign.party || "Unknown"}
        </p>

        {/* Story */}
        <p className="text-sm text-gray-700 line-clamp-2 mb-3">
          {campaign.story}
        </p>

        {/* Progress */}
        <div className="mb-3">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Pledged</span>
            <span>
              Ξ {campaign.raised.toFixed(2)} / {campaign.goal.toFixed(2)}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
            <div
              className="bg-blue-500 h-2 rounded-full"
              style={{
                width: `${Math.min(
                  (campaign.raised / campaign.goal) * 100,
                  100
                )}%`,
              }}
            ></div>
          </div>
        </div>

        {/* Extra Info */}
        <div className="flex justify-between text-sm text-gray-600 mb-4">
          <span>{campaign.donorCount} Donors</span>
          <span>Deadline: {deadlineDate}</span>
        </div>

        {/* View Campaign Button */}
        <Link
          to={`/campaign/${campaign.id}`}
          className="block text-center bg-accentColor text-white text-sm font-medium py-2 rounded-xl hover:bg-green-700 transition"
        >
          View Campaign
        </Link>
      </div>
    </div>
  );
};

export default CampaignCard;
