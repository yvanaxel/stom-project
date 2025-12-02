import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronRight,
  Check,
  Star,
  TrendingUp,
  Shield,
  Zap,
  Mail,
  MessageSquare,
  ArrowLeft,
  CreditCard,
  X,
} from "lucide-react";

const HomePage = () => {
  const [currentPage, setCurrentPage] = useState("home");
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginKey, setLoginKey] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [isKeyValid, setIsKeyValid] = useState(null);
  const [paymentData, setPaymentData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    bank: "Equity Bank",
    stockName: "",
  });
  const [productKey, setProductKey] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const plans = [
    {
      id: "week",
      name: "Weekly Plan",
      price: "15,000",
      duration: "week",
      features: [
        "Real-time stock tracking",
        "Basic analytics",
        "Email support",
        "7 days validity",
      ],
      popular: false,
    },
    {
      id: "month",
      name: "Monthly Plan",
      price: "40,000",
      duration: "month",
      features: [
        "All Weekly features",
        "Advanced analytics",
        "Priority support",
        "30 days validity",
        "Portfolio insights",
      ],
      popular: true,
    },
    {
      id: "year",
      name: "Annual Plan",
      price: "450,000",
      duration: "year",
      features: [
        "All Monthly features",
        "Custom reports",
        "24/7 phone support",
        "365 days validity",
        "API access",
        "Premium indicators",
      ],
      popular: false,
    },
  ];

  const navigate = useNavigate();

  // Particles effect
  useEffect(() => {
    if (currentPage === "home") {
      const canvas = document.getElementById("particle-canvas");
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      let particlesArray = [];
      const numberOfParticles = 50;

      // Measure window size
      const setSize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      window.addEventListener("resize", setSize);

      // Particle class
      class Particle {
        constructor() {
          this.x = Math.random() * canvas.width;
          this.y = Math.random() * canvas.height;
          this.size = Math.random() * 2 + 0.5;
          this.speedX = Math.random() * 1 - 0.5;
          this.speedY = Math.random() * 1 - 0.5;
          this.color = `rgba(${Math.random() * 70 + 150}, ${
            Math.random() * 70 + 150
          }, ${Math.random() * 70 + 200}, ${Math.random() * 0.5 + 0.2})`;
        }

        update() {
          this.x += this.speedX;
          this.y += this.speedY;

          if (this.x > canvas.width || this.x < 0) {
            this.speedX = -this.speedX;
          }
          if (this.y > canvas.height || this.y < 0) {
            this.speedY = -this.speedY;
          }
        }

        draw() {
          ctx.fillStyle = this.color;
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Create particles
      const init = () => {
        particlesArray = [];
        for (let i = 0; i < numberOfParticles; i++) {
          particlesArray.push(new Particle());
        }
      };

      // Animate particles
      const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particlesArray.length; i++) {
          particlesArray[i].update();
          particlesArray[i].draw();
        }

        // Connect particles
        connectParticles();
        requestAnimationFrame(animate);
      };

      // Connect particles with lines
      const connectParticles = () => {
        const maxDistance = 100;
        for (let a = 0; a < particlesArray.length; a++) {
          for (let b = a; b < particlesArray.length; b++) {
            const dx = particlesArray[a].x - particlesArray[b].x;
            const dy = particlesArray[a].y - particlesArray[b].y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < maxDistance) {
              ctx.strokeStyle = `rgba(150, 180, 255, ${
                1 - distance / maxDistance
              })`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
              ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
              ctx.stroke();
            }
          }
        }
      };

      init();
      animate();

      return () => {
        window.removeEventListener("resize", setSize);
      };
    }
  }, [currentPage]);

  const generateProductKey = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "";
    for (let i = 0; i < 16; i++) {
      if (i > 0 && i % 4 === 0) result += "-";
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handlePayment = async () => {
    setIsProcessing(true);

    // Simulate payment processing
    await new Promise((resolve) => setTimeout(resolve, 3000));

    const key = generateProductKey();
    setProductKey(key);
    setIsProcessing(false);
    setCurrentPage("success");
  };

  const handleSendKey = (method) => {
    if (method === "email") {
      alert(`Product key sent to ${paymentData.email}`);
    } else {
      alert(`Product key sent to ${paymentData.phone} via SMS`);
    }
  };

  const validateProductKey = () => {
    setIsValidating(true);

    setTimeout(() => {
      const isValid = /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(
        loginKey
      );
      setIsKeyValid(isValid);
      setIsValidating(false);

      if (isValid) {
        setTimeout(() => {
          setShowLoginModal(false);
          navigate("/login"); // 👈 redirect to login page
        }, 1000);
      }
    }, 1500);
  };

  if (currentPage === "payment") {
    return (
      <div className="min-h-screen bg-gray-900 text-white">
        <div className="container mx-auto px-6 py-12">
          <button
            onClick={() => setCurrentPage("home")}
            className="flex items-center text-blue-400 hover:text-blue-300 mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Plans
          </button>

          <div className="max-w-2xl mx-auto">
            <div className="bg-gray-800 rounded-2xl p-8 shadow-2xl">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold mb-2">
                  Complete Your Purchase
                </h2>
                <p className="text-gray-400">
                  You selected: {selectedPlan?.name} - {selectedPlan?.price} FRW
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handlePayment();
                }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      First Name
                    </label>
                    <input
                      type="text"
                      required
                      value={paymentData.firstName}
                      onChange={(e) =>
                        setPaymentData({
                          ...paymentData,
                          firstName: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none transition-colors"
                      placeholder="Enter first name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Last Name
                    </label>
                    <input
                      type="text"
                      required
                      value={paymentData.lastName}
                      onChange={(e) =>
                        setPaymentData({
                          ...paymentData,
                          lastName: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none transition-colors"
                      placeholder="Enter last name"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={paymentData.email}
                    onChange={(e) =>
                      setPaymentData({ ...paymentData, email: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none transition-colors"
                    placeholder="Enter email address"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={paymentData.phone}
                    onChange={(e) =>
                      setPaymentData({ ...paymentData, phone: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none transition-colors"
                    placeholder="Enter phone number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Payment Method
                  </label>
                  <select
                    value={paymentData.bank}
                    onChange={(e) =>
                      setPaymentData({ ...paymentData, bank: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none transition-colors"
                  >
                    <option value="Equity Bank">Equity Bank</option>
                    <option value="MTN Mobile Money">MTN Mobile Money</option>
                    <option value="Airtel Money">Airtel Money</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Stock Name
                  </label>
                  <input
                    type="text"
                    required
                    value={paymentData.stockName}
                    onChange={(e) =>
                      setPaymentData({
                        ...paymentData,
                        stockName: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none transition-colors"
                    placeholder="Enter stock name to track"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 py-4 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isProcessing ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Processing Payment...
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5 mr-2" />
                      Pay {selectedPlan?.price} FRW
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentPage === "success") {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-gray-800 rounded-2xl p-8 shadow-2xl">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="w-8 h-8 text-white" />
            </div>

            <h2 className="text-2xl font-bold mb-4">Payment Successful!</h2>
            <p className="text-gray-400 mb-6">Your product key is ready</p>

            <div className="bg-gray-700 rounded-lg p-4 mb-6">
              <code className="text-green-400 text-lg font-mono">
                {productKey}
              </code>
            </div>

            <div className="flex gap-3 mb-6">
              <button
                onClick={() => handleSendKey("email")}
                className="flex-1 bg-blue-600 hover:bg-blue-700 py-3 rounded-lg transition-colors flex items-center justify-center"
              >
                <Mail className="w-4 h-4 mr-2" />
                Email Key
              </button>
              <button
                onClick={() => handleSendKey("sms")}
                className="flex-1 bg-purple-600 hover:bg-purple-700 py-3 rounded-lg transition-colors flex items-center justify-center"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                SMS Key
              </button>
            </div>

            <button
              onClick={() => navigate("/login")}
              className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105"
            >
              Continue to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Login Modal
  const LoginModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-800 rounded-2xl p-8 max-w-md w-full relative">
        <button
          onClick={() => {
            setShowLoginModal(false);
            setIsKeyValid(null);
            setLoginKey("");
          }}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
        >
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-2xl font-bold mb-6 text-center">
          Login to Stock System
        </h2>

        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Product Key</label>
          <input
            type="text"
            value={loginKey}
            onChange={(e) => {
              setLoginKey(e.target.value);
              setIsKeyValid(null);
            }}
            className="w-full px-4 py-3 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none transition-colors"
            placeholder="Enter your product key"
          />
        </div>

        {isKeyValid === false && (
          <div className="mb-4 p-3 bg-red-900/50 border border-red-700 rounded-lg text-red-300">
            Invalid product key. Please check and try again.
          </div>
        )}

        <button
          onClick={validateProductKey}
          disabled={isValidating || !loginKey}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 py-3 rounded-lg font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isValidating ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Validating...
            </>
          ) : isKeyValid ? (
            <>
              <Check className="w-5 h-5 mr-2" />
              Key Valid - Redirecting...
            </>
          ) : (
            "Validate Key"
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-900 text-white relative overflow-hidden">
      {/* Particles Canvas */}
      <canvas
        id="particle-canvas"
        className="absolute inset-0 w-full h-full opacity-20"
      />

      <div className="relative z-10">
        {/* Header */}
        <header className="container mx-auto px-6 py-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
              StoM
            </h1>
            <div className="right flex flex-row items-center justify-center h-full">
              <p className="mb-2 mr-4">Already purchased?</p>
              <button
                onClick={() => setShowLoginModal(true)}
                className="px-4 py-2 bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors flex items-center"
              >
                Login
              </button>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <div className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-purple-600/20 to-pink-600/20"></div>
          <div className="container mx-auto px-6 py-20 relative z-10">
            <div className="text-center max-w-4xl mx-auto">
              <div className="inline-block mb-6">
                <div className="flex items-center bg-gray-800 rounded-full px-6 py-3 border border-gray-700">
                  <TrendingUp className="w-5 h-5 text-blue-400 mr-2" />
                  <span className="text-sm text-gray-300">
                    Professional Stock Management System
                  </span>
                </div>
              </div>

              <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent animate-pulse">
                StoM
              </h1>

              <p className="text-xl md:text-2xl text-gray-300 mb-8 leading-relaxed">
                Transform your investment strategy with our cutting-edge stock
                management platform. Real-time analytics, advanced insights, and
                professional-grade tools.
              </p>

              <button
                onClick={() => {
                  const popularPlan = plans.find((plan) => plan.popular);
                  setSelectedPlan(popularPlan);
                  setCurrentPage("payment");
                }}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 flex items-center justify-center mx-auto"
              >
                Get Started
                <ChevronRight className="w-5 h-5 ml-2" />
              </button>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="py-20 bg-gray-800/50">
          <div className="container mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">Why Choose StoM?</h2>
              <p className="text-xl text-gray-400">
                Powerful features designed for serious investors
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: <TrendingUp className="w-8 h-8" />,
                  title: "Real-time Analytics",
                  description:
                    "Get instant market insights with our advanced analytical tools and real-time data feeds.",
                },
                {
                  icon: <Shield className="w-8 h-8" />,
                  title: "Secure Platform",
                  description:
                    "Bank-level security with encrypted data transmission and secure storage protocols.",
                },
                {
                  icon: <Zap className="w-8 h-8" />,
                  title: "Lightning Fast",
                  description:
                    "Execute trades and access data at lightning speed with our optimized infrastructure.",
                },
              ].map((feature, index) => (
                <div
                  key={index}
                  className="bg-gray-800 rounded-2xl p-8 hover:bg-gray-700 transition-all duration-300 transform hover:scale-105"
                >
                  <div className="text-blue-400 mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-gray-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Pricing Section */}
        <div className="py-20">
          <div className="container mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">Choose Your Plan</h2>
              <p className="text-xl text-gray-400">
                Flexible pricing for every type of investor
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className={`relative bg-gray-800 rounded-2xl p-8 transition-all duration-300 transform hover:scale-105 ${
                    plan.popular ? "ring-2 ring-blue-500 scale-105" : ""
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-1 rounded-full text-sm font-semibold flex items-center">
                        <Star className="w-4 h-4 mr-1" />
                        Most Popular
                      </div>
                    </div>
                  )}

                  <div className="text-center mb-8">
                    <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                    <div className="text-4xl font-bold mb-2">
                      {plan.price}{" "}
                      <span className="text-lg text-gray-400">FRW</span>
                    </div>
                    <p className="text-gray-400">per {plan.duration}</p>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center">
                        <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-gray-300">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => {
                      setSelectedPlan(plan);
                      setCurrentPage("payment");
                    }}
                    className={`w-full py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 ${
                      plan.popular
                        ? "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                        : "bg-gray-700 hover:bg-gray-600"
                    }`}
                  >
                    Choose {plan.name}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="py-20 bg-gradient-to-r from-blue-600/10 to-purple-600/10">
          <div className="container mx-auto px-6 text-center">
            <h2 className="text-4xl font-bold mb-6">Ready to Start Trading?</h2>
            <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
              Join thousands of successful traders who trust StoM for their
              investment needs.
            </p>
            <button
              onClick={() => {
                const popularPlan = plans.find((plan) => plan.popular);
                setSelectedPlan(popularPlan);
                setCurrentPage("payment");
              }}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105"
            >
              Start Your Journey Today
            </button>
          </div>
        </div>

        {/* Footer */}
        <footer className="py-12 border-t border-gray-800">
          <div className="container mx-auto px-6 text-center">
            <p className="text-gray-500 text-sm">
              © 2025 StoM. All rights reserved.
            </p>
            <p className="text-gray-500 text-sm">Powered by LinkFy Connect</p>
          </div>
        </footer>
      </div>

      {/* Login Modal */}
      {showLoginModal && <LoginModal />}
    </div>
  );
};

export default HomePage;
