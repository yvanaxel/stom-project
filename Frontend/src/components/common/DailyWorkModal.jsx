import React, { useState } from "react";
import { FiX } from "react-icons/fi";
import { useDailyWork } from "../../context/DailyWorkContext";

const DailyWorkModal = ({ isOpen, isClosed }) => {
  const {
    workDay,
    startWorkDay,
    endWorkDay,
    canEndWorkDay,
  } = useDailyWork();

  const today = new Date().toLocaleDateString();

  const handleConfirm = () => {
    if (workDay) {
      endWorkDay({ notes: "", closingCash: 0 });
    } else {
      startWorkDay({
        date: new Date().toISOString().split("T")[0],
        notes: "",
        openingCash: 0,
      });
    }
    setDailyWorkModal(false);
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="relative bg-gray-800 rounded-lg max-w-5xl w-full max-h-[90vh] min-h-[75vh] flex items-center overflow-y-auto px-20 grid grid-cols-1 md:grid-cols-2 gap-6">
        <button
          onClick={() => setDailyWorkModal(false)}
          className="absolute top-4 right-4 text-white hover:cursor-pointer text-2xl hover:text-red-500"
          aria-label="Close"
        >
          <FiX />
        </button>

        {/* Left Panel - Summary */}
        <div className="space-y-4 text-sm text-gray-100">
          <h2 className="text-xl font-bold">Previous Day Summary</h2>
          <ul className="space-y-2">
            <li>
              <strong>Date:</strong> {today}
            </li>
            {workDay ? (
              <>
                <li>
                  <strong>Start Time:</strong>{" "}
                  {new Date(workDay.startTime).toLocaleTimeString()}
                </li>
                <li>
                  <strong>Opening Cash on Hand:</strong>{" "}
                  {workDay.openingCash} RWF
                </li>
              </>
            ) : (
              <li>No previous work day data available</li>
            )}
          </ul>
        </div>

        {/* Right Panel - Form */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white">
            {workDay ? "End Today's Work" : "Start Today's Work"}
          </h2>

          {!workDay ? (
            <>
              <input
                type="date"
                defaultValue={new Date().toISOString().split("T")[0]}
                className="w-full bg-gray-700 rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                required
              />
              <textarea
                placeholder="Notes or Remarks"
                rows="4"
                className="w-full bg-gray-700 rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
              />
              <input
                type="number"
                placeholder="Opening Cash on Hand (RWF)"
                className="w-full bg-gray-700 rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                required
              />
            </>
          ) : (
            <>
              <div className="text-sm text-gray-400 space-y-2">
                <div>
                  Start Time:{" "}
                  {new Date(workDay.startTime).toLocaleTimeString()}
                </div>
                <div>Opening Cash: {workDay.openingCash} RWF</div>
              </div>
              <textarea
                placeholder="Closing notes (optional)"
                rows="4"
                className="w-full bg-gray-700 rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
              />
            </>
          )}

          <button
            onClick={handleConfirm}
            className={`w-full py-2 rounded transition ${
              workDay
                ? canEndWorkDay()
                  ? "bg-red-600 hover:bg-red-700 text-white"
                  : "bg-gray-600 text-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 text-white"
            }`}
            disabled={workDay && !canEndWorkDay()}
          >
            {workDay ? "End Work Day" : "Confirm Start"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DailyWorkModal;
