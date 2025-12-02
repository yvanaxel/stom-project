import React from "react";

const Loading = () => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white bg-opacity-80">
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 rounded-full border-4 border-blue-500 border-t-transparent animate-spin"></div>
        <div
          className="absolute inset-0 rounded-full border-4 border-indigo-400 border-b-transparent"
          style={{
            animation: "spinReverse 1s linear infinite",
          }}
        ></div>
        <div className="absolute top-full mt-4 w-full text-center text-gray-600 font-medium">
          Loading...
        </div>
      </div>

      {/* Inline keyframes for reverse spin */}
      <style>
        {`
          @keyframes spinReverse {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(-360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default Loading;
