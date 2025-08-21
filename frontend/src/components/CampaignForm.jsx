import { useState } from "react";
import { ethers } from "ethers";
import { useContractContext } from "../context/ContractContext";

const CampaignForm = () => {
  const { contract, loading } = useContractContext();
  const [form, setForm] = useState({
    title: "",
    story: "",
    image: "",
    goal: "",
    deadline: "",
    refundIfGoalNotMet: false,
    refundIfCancelled: false,
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!contract) return alert("Contract not loaded yet");

    try {
      setSubmitting(true);

      const tx = await contract.startCampaign(
        form.title,
        form.story,
        form.image,
        ethers.parseEther(form.goal),
        Math.floor(new Date(form.deadline).getTime() / 1000),
        form.refundIfGoalNotMet,
        form.refundIfCancelled
      );

      await tx.wait();
      alert("Campaign created successfully!");

      setForm({
        title: "",
        story: "",
        image: "",
        goal: "",
        deadline: "",
        refundIfGoalNotMet: false,
        refundIfCancelled: false,
      });
    } catch (err) {
      console.error(err);
      alert("Error creating campaign");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="text-center mt-10">Loading contract...</p>;

  return (
    <form onSubmit={handleSubmit} className="max-w-lg mx-auto bg-white p-6 rounded-2xl shadow-md space-y-4">
      <h2 className="text-xl font-bold">Create Campaign</h2>

      <input
        type="text"
        name="title"
        value={form.title}
        onChange={handleChange}
        placeholder="Campaign Title"
        className="w-full border p-2 rounded"
        required
      />

      <textarea
        name="story"
        value={form.story}
        onChange={handleChange}
        placeholder="Tell your story..."
        className="w-full border p-2 rounded"
        required
      />

      <input
        type="url"
        name="image"
        value={form.image}
        onChange={handleChange}
        placeholder="Image URL/IPFS hash"
        className="w-full border p-2 rounded"
        required
      />

      <input
        type="number"
        name="goal"
        value={form.goal}
        onChange={handleChange}
        placeholder="Goal in ETH"
        className="w-full border p-2 rounded"
        required
      />

      <input
        type="date"
        name="deadline"
        value={form.deadline}
        onChange={handleChange}
        className="w-full border p-2 rounded"
        required
      />

      <label className="flex items-center space-x-2">
        <input
          type="checkbox"
          name="refundIfGoalNotMet"
          checked={form.refundIfGoalNotMet}
          onChange={handleChange}
        />
        <span>Refund if goal not met</span>
      </label>

      <label className="flex items-center space-x-2">
        <input
          type="checkbox"
          name="refundIfCancelled"
          checked={form.refundIfCancelled}
          onChange={handleChange}
        />
        <span>Refund if campaign is cancelled</span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
      >
        {submitting ? "Creating..." : "Create Campaign"}
      </button>
    </form>
  );
};

export default CampaignForm;
