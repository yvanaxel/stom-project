import React, { useState, useEffect, useRef } from "react";
import {
  FiSearch,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiChevronDown,
  FiX,
  FiAlertTriangle,
  FiPackage,
  FiEye,
  FiRefreshCw,
  FiShoppingCart,
  FiGrid,
  FiTable,
  FiGitMerge,
  FiMic,
  FiCamera,
  FiType,
  FiCheck,
  FiStopCircle,
} from "react-icons/fi";
import { useStock } from "../context/StockContext";
import { useProduct } from "../context/ProductContext";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useBatchContext } from "../context/BatchContext";
import SellProductModal from "../components/products/SellForm";
import EditBatchModal from "../components/products/EditBatchModal";
import MergeBatchModal from "../components/common/MergeBatchesModal";

const Stock = () => {
  const {
    stocks,
    loading,
    error,
    fetchStocks,
    createStock,
    updateStock,
    deleteStock,
  } = useStock();
  const { batches, getBatches, updateBatch, deleteBatch, setBatches } =
    useBatchContext();
  const { products, fetchProducts } = useProduct();
  const [filteredStocks, setFilteredStocks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [selectedItem, setSelectedItem] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [sellQuantities, setSellQuantities] = useState({});
  const [searchBatchPrice, setSearchBatchPrice] = useState("");
  const [filterBatchDateFrom, setFilterBatchDateFrom] = useState("");
  const [filterBatchDateTo, setFilterBatchDateTo] = useState("");
  const [filteredBatches, setFilteredBatches] = useState([]);
  const [selectedBatchIds, setSelectedBatchIds] = useState(new Set());
  const [deleteIcon, setDeleteIcon] = useState(false);
  const [isSubmittingStock, setIsSubmittingStock] = useState(false);
  const [filters, setFilters] = useState({
    category: "",
    stockStatus: "",
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [newStock, setNewStock] = useState({
    product: "",
    costPrice: "",
    salePrice: "",
    currentStock: "",
    minimumStockLevel: "",
    createdAt: "",
    notes: "",
  });

  // New states for input methods
  const [inputMethodModalOpen, setInputMethodModalOpen] = useState(false);
  const [isVoiceInputActive, setIsVoiceInputActive] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState("");
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraImage, setCameraImage] = useState(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const recognitionRef = useRef(null);

  // For selling
  const [sellMethodModalOpen, setSellMethodModalOpen] = useState(false);
  const [isSellVoiceActive, setIsSellVoiceActive] = useState(false);
  const [sellVoiceTranscript, setSellVoiceTranscript] = useState("");
  const [isSellCameraActive, setIsSellCameraActive] = useState(false);
  const [sellCameraImage, setSellCameraImage] = useState(null);

  useEffect(() => {
    fetchStocks();
    fetchProducts();
  }, []);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  useEffect(() => {
    if (selectedItem?._id) {
      getBatches(selectedItem._id);
    }
  }, [selectedItem]);

  useEffect(() => {
    setFilteredBatches(batches);
  }, [batches]);

  // Initialize voice recognition
  useEffect(() => {
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = "en-US";

      recognitionRef.current.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((result) => result[0])
          .map((result) => result.transcript)
          .join("");

        if (isVoiceInputActive) {
          setVoiceTranscript(transcript);
        } else if (isSellVoiceActive) {
          setSellVoiceTranscript(transcript);
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error("Speech recognition error", event.error);
        toast.error(`Speech recognition error: ${event.error}`);
        stopVoiceRecognition();
      };
    } else {
      console.warn("Speech recognition not supported in this browser");
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  // Start voice recognition
  const startVoiceRecognition = (isForSell = false) => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
        if (isForSell) {
          setIsSellVoiceActive(true);
          setSellVoiceTranscript("");
        } else {
          setIsVoiceInputActive(true);
          setVoiceTranscript("");
        }
      } catch (error) {
        console.error("Error starting voice recognition:", error);
        toast.error("Failed to start voice recognition");
      }
    } else {
      toast.error("Speech recognition is not supported in your browser");
    }
  };

  // Stop voice recognition
  const stopVoiceRecognition = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsVoiceInputActive(false);
    setIsSellVoiceActive(false);
  };

  // Process voice input for adding stock
  const processVoiceInput = () => {
    // Simple voice command parsing (this would be more sophisticated in a real app)
    const transcript = voiceTranscript.toLowerCase();

    // Extract quantities and product names (simplified example)
    const quantityMatch = transcript.match(/(\d+)\s*(pieces|pcs|units|items)/);
    const productMatch = transcript.match(/(add|stock)\s+([a-zA-Z\s]+)/);

    if (quantityMatch && productMatch) {
      const quantity = parseInt(quantityMatch[1]);
      const productName = productMatch[2].trim();

      // Find product by name
      const foundProduct = products.find((p) =>
        p.productName.toLowerCase().includes(productName.toLowerCase())
      );

      if (foundProduct) {
        setNewStock({
          ...newStock,
          product: foundProduct._id,
          currentStock: quantity.toString(),
          costPrice: foundProduct.costPrice,
          salePrice: foundProduct.salePrice,
        });
        toast.success(
          `Added ${quantity} of ${foundProduct.productName} from voice input`
        );
      } else {
        toast.error(`Product "${productName}" not found`);
      }
    } else {
      toast.error("Could not understand the voice command. Please try again.");
    }

    stopVoiceRecognition();
    setInputMethodModalOpen(false);
    setIsAddModalOpen(true);
  };

  // Process voice input for selling
  const processSellVoiceInput = () => {
    const transcript = sellVoiceTranscript.toLowerCase();

    // Extract quantities and product names (simplified example)
    const quantityMatch = transcript.match(/(\d+)\s*(pieces|pcs|units|items)/);
    const productMatch = transcript.match(/(sell|sale)\s+([a-zA-Z\s]+)/);

    if (quantityMatch && productMatch && selectedBatchIds.size > 0) {
      const quantity = parseInt(quantityMatch[1]);
      setSellQuantities({
        ...sellQuantities,
        [Array.from(selectedBatchIds)[0]]: quantity,
      });
      toast.success(`Selling ${quantity} items from voice input`);
    } else {
      toast.error("Could not understand the voice command. Please try again.");
    }

    stopVoiceRecognition();
    setSellMethodModalOpen(false);
  };

  // Initialize camera
  const startCamera = (isForSell = false) => {
    if (isForSell) {
      setIsSellCameraActive(true);
    } else {
      setIsCameraActive(true);
    }

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: true })
        .then((stream) => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch((error) => {
          console.error("Error accessing camera:", error);
          toast.error("Could not access camera");
          stopCamera(isForSell);
        });
    } else {
      toast.error("Camera access is not supported in your browser");
      stopCamera(isForSell);
    }
  };

  // Stop camera
  const stopCamera = (isForSell = false) => {
    if (isForSell) {
      setIsSellCameraActive(false);
      setSellCameraImage(null);
    } else {
      setIsCameraActive(false);
      setCameraImage(null);
    }

    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach((track) => track.stop());
    }
  };

  // Capture image from camera
  const captureImage = (isForSell = false) => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");

      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Draw current video frame to canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Convert to data URL
      const imageDataUrl = canvas.toDataURL("image/png");

      if (isForSell) {
        setSellCameraImage(imageDataUrl);
      } else {
        setCameraImage(imageDataUrl);
      }

      // Process the image (in a real app, this would call an OCR API)
      setIsProcessingImage(true);
      setTimeout(() => {
        setIsProcessingImage(false);
        toast.info(
          "Image captured. In a real application, this would extract product information using OCR."
        );

        if (!isForSell) {
          setInputMethodModalOpen(false);
          setIsAddModalOpen(true);
        }
      }, 2000);
    }
  };

  // Helper function to get latest stock entry for a product
  const getLatestStockEntry = (product) => {
    if (!product.stockins || product.stockins.length === 0) {
      return null;
    }
    // Sort by createdAt descending and return the first (latest) one
    const sortedStockIns = [...product.stockins].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    return sortedStockIns[0];
  };

  // Helper function to get total current stock for a product
  const getTotalCurrentStock = (product) => {
    if (!product.stockins || product.stockins.length === 0) {
      return 0;
    }
    return product.stockins.reduce(
      (total, stockin) => total + (stockin.currentStock || 0),
      0
    );
  };

  // Apply filters and sorting
  useEffect(() => {
    if (!stocks || stocks.length === 0) {
      setFilteredStocks([]);
      return;
    }

    let result = [...stocks];

    // Only show products that have stock entries
    result = result.filter(
      (stock) => stock.stockins && stock.stockins.length > 0
    );

    if (searchTerm) {
      const searchTermLower = searchTerm.toLowerCase();
      result = result.filter(
        (stock) =>
          stock.productName.toLowerCase().includes(searchTermLower) ||
          (stock.sku && stock.sku.toLowerCase().includes(searchTermLower))
      );
    }

    if (filters.category) {
      result = result.filter((stock) => stock.category === filters.category);
    }

    if (filters.stockStatus) {
      if (filters.stockStatus === "low") {
        result = result.filter((stock) => {
          const totalStock = getTotalCurrentStock(stock);
          const latestEntry = getLatestStockEntry(stock);
          const minLevel = latestEntry?.minimumStockLevel || 0;
          return totalStock > 0 && totalStock < minLevel;
        });
      } else if (filters.stockStatus === "out") {
        result = result.filter((stock) => getTotalCurrentStock(stock) <= 0);
      }
    }

    if (sortConfig.key) {
      result.sort((a, b) => {
        let aValue, bValue;

        if (sortConfig.key === "currentStock") {
          aValue = getTotalCurrentStock(a);
          bValue = getTotalCurrentStock(b);
        } else if (sortConfig.key === "salePrice") {
          const aLatest = getLatestStockEntry(a);
          const bLatest = getLatestStockEntry(b);
          aValue = aLatest?.salePrice || 0;
          bValue = bLatest?.salePrice || 0;
        } else {
          aValue = a[sortConfig.key];
          bValue = b[sortConfig.key];
        }

        if (aValue < bValue) {
          return sortConfig.direction === "asc" ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === "asc" ? 1 : -1;
        }
        return 0;
      });
    }

    setFilteredStocks(result);
  }, [stocks, searchTerm, filters, sortConfig]);

  useEffect(() => {
    if (!batches || batches.length === 0) {
      setFilteredBatches([]);
      return;
    }

    const filtered = batches.filter((batch) => {
      const priceString = `${batch.costPrice} ${batch.salePrice}`;
      const matchesPrice =
        searchBatchPrice.trim() === "" ||
        priceString.includes(searchBatchPrice.trim());

      const batchDate = new Date(batch.createdAt);
      const fromDate = filterBatchDateFrom
        ? new Date(filterBatchDateFrom)
        : null;
      const toDate = filterBatchDateTo ? new Date(filterBatchDateTo) : null;

      const matchesDate =
        (!fromDate || batchDate >= fromDate) &&
        (!toDate || batchDate <= toDate);

      return matchesPrice && matchesDate;
    });

    setFilteredBatches(filtered);
  }, [batches, searchBatchPrice, filterBatchDateFrom, filterBatchDateTo]);

  const requestSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const handleViewItem = (stock) => {
    setSelectedItem(stock);
    setIsViewModalOpen(true);
  };

  const handleEditItem = (stock) => {
    setSelectedItem({ ...stock });
    setIsEditModalOpen(true);
  };

  const handleProductChange = (e) => {
    const selectedProductId = e.target.value;
    const product = products.find((p) => p._id === selectedProductId);

    if (product) {
      setNewStock((prev) => ({
        ...prev,
        product: selectedProductId,
        costPrice: product.costPrice,
        salePrice: product.salePrice,
      }));
    }
  };

  const handleDeleteItem = async (id) => {
    if (window.confirm("Are you sure you want to delete this stock entry?")) {
      try {
        await deleteStock(id);
        toast.success("Stock entry deleted successfully");
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to delete stock entry"
        );
      }
    }
  };

  const handleAddStock = async (e) => {
    e.preventDefault();
    setIsSubmittingStock(true);
    try {
      const productToUpdate = products.find((p) => p._id === newStock.product);

      if (!productToUpdate) {
        toast.error("Selected product not found");
        return;
      }

      // Create or update stock entry
      const existingStock = stocks.find((s) => s.product === newStock.product);

      if (existingStock) {
        await updateStock(existingStock._id, {
          currentStock:
            existingStock.currentStock + parseInt(newStock.currentStock),
        });
      } else {
        await createStock({
          product: newStock.product,
          productName: productToUpdate.productName,
          costPrice: newStock.costPrice || productToUpdate.costPrice,
          salePrice: newStock.salePrice || productToUpdate.salePrice,
          currentStock: parseInt(newStock.currentStock, 10),
          minimumStockLevel: parseInt(newStock.minimumStockLevel, 10),
          createdAt: newStock.createdAt,
          notes: newStock.notes?.trim() || "Stock added without notes",
        });
      }

      toast.success("Stock added successfully");
      setNewStock({
        product: "",
        currentStock: "",
        notes: "",
      });
      setIsAddModalOpen(false);
      fetchStocks();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add stock");
    } finally {
      setIsSubmittingStock(false);
    }
  };

  const handleSaveChanges = async () => {
    const latestStockEntry = getLatestStockEntry(selectedItem);
    if (!selectedItem || !latestStockEntry) return;

    try {
      await updateStock(latestStockEntry._id, {
        currentStock: latestStockEntry.currentStock,
        minimumStockLevel: latestStockEntry.minimumStockLevel,
        costPrice: latestStockEntry.costPrice,
        salePrice: latestStockEntry.salePrice,
        notes: latestStockEntry.notes || "",
      });

      await fetchStocks();
      setIsEditModalOpen(false);
      toast.success("Stock updated successfully");
    } catch (err) {
      console.error("Failed to update stock:", err);
      toast.error("Failed to update stock");
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);

    try {
      await Promise.all([fetchStocks(), fetchProducts()]);
      toast.success("Data refreshed successfully");
    } catch (err) {
      toast.error("Failed to refresh data");
    } finally {
      setIsRefreshing(false);
    }
  };

  // Get unique categories for filter dropdown
  const categories =
    stocks && stocks.length > 0
      ? [...new Set(stocks.map((stock) => stock.category))].sort()
      : [];

  // Format RWF currency
  const formatRWF = (amount) => {
    return new Intl.NumberFormat("en-RW", {
      style: "currency",
      currency: "RWF",
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  // Stock summary statistics
  const stockStats = [
    {
      title: "Total Items",
      value: filteredStocks.length,
      icon: <FiPackage className="text-blue-500" />,
    },
    {
      title: "Low Stock",
      value: filteredStocks.filter((stock) => {
        const totalStock = getTotalCurrentStock(stock);
        const latestEntry = getLatestStockEntry(stock);
        const minLevel = latestEntry?.minimumStockLevel || 0;
        return totalStock > 0 && totalStock < minLevel;
      }).length,
      icon: <FiAlertTriangle className="text-yellow-500" />,
    },
    {
      title: "Out of Stock",
      value: filteredStocks.filter((stock) => getTotalCurrentStock(stock) <= 0)
        .length,
      icon: <FiAlertTriangle className="text-red-500" />,
    },
    {
      title: "Inventory Value",
      value: filteredStocks.reduce((sum, stock) => {
        const totalStock = getTotalCurrentStock(stock);
        const latestEntry = getLatestStockEntry(stock);
        const unitPrice = latestEntry?.salePrice || 0;
        return sum + totalStock * unitPrice;
      }, 0),
      icon: <FiPackage className="text-green-500" />,
    },
  ];

  const [viewMode, setViewMode] = useState(false);

  const [isSellOpen, setIsSellOpen] = useState(false);
  const [productToSell, setProductToSell] = useState(null);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [batchToEdit, setBatchToEdit] = useState(null);
  const handleUpdateBatch = (updatedBatch) => {
    console.log("Updated:", updatedBatch);
  };

  const [isMergeModalOpen, setIsMergeModalOpen] = useState(false);
  const [batchesToMerge, setBatchesToMerge] = useState([]);
  const { mergeBatches } = useBatchContext();

  const handleMerge = (mergePayload) => {
    mergeBatches(mergePayload);
    setIsMergeModalOpen(false);
    setSelectedBatchIds(new Set());
  };

  // Loading component
  const LoadingSpinner = () => (
    <div className="flex items-center justify-center py-8">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      <span className="ml-3 text-gray-400">Loading stocks...</span>
    </div>
  );

  // Empty state component
  const EmptyState = () => (
    <div className="flex flex-col items-center justify-center py-12 text-gray-400">
      <FiPackage className="text-6xl mb-4 text-gray-600" />
      <h3 className="text-xl font-semibold mb-2">No Stock Entries Found</h3>
      <p className="text-center mb-6">
        {searchTerm || filters.category || filters.stockStatus
          ? "No stocks match your current filters. Try adjusting your search criteria."
          : "You haven't added any stock entries yet. Click the 'Add Stock' button to get started."}
      </p>
      {!searchTerm && !filters.category && !filters.stockStatus && (
        <button
          onClick={() => setInputMethodModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors"
        >
          <FiPlus />
          Add Your First Stock
        </button>
      )}
    </div>
  );

  // Input Method Selection Modal
  const InputMethodModal = ({ isOpen, onClose, isForSell = false }) => {
    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-60 p-4">
        <div className="bg-gray-800 rounded-lg max-w-md w-full p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">
              {isForSell ? "Sell Product" : "Add Stock"} - Choose Input Method
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <FiX size={24} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <button
              onClick={() => {
                if (isForSell) {
                  startVoiceRecognition(true);
                } else {
                  startVoiceRecognition();
                }
                onClose();
              }}
              className="flex items-center justify-center p-6 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
            >
              <div className="text-center">
                <FiMic className="text-3xl mx-auto mb-2 text-blue-400" />
                <h3 className="font-semibold">Voice Input</h3>
                <p className="text-sm text-gray-400 mt-1">
                  Speak to add stock items
                </p>
              </div>
            </button>

            <button
              onClick={() => {
                if (isForSell) {
                  startCamera(true);
                } else {
                  startCamera();
                }
                onClose();
              }}
              className="flex items-center justify-center p-6 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
            >
              <div className="text-center">
                <FiCamera className="text-3xl mx-auto mb-2 text-green-400" />
                <h3 className="font-semibold">Camera Scan</h3>
                <p className="text-sm text-gray-400 mt-1">
                  Scan product barcode or take picture
                </p>
              </div>
            </button>

            <button
              onClick={() => {
                if (isForSell) {
                  setSellMethodModalOpen(false);
                  setIsSellOpen(true);
                } else {
                  setInputMethodModalOpen(false);
                  setIsAddModalOpen(true);
                }
              }}
              className="flex items-center justify-center p-6 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
            >
              <div className="text-center">
                <FiType className="text-3xl mx-auto mb-2 text-yellow-400" />
                <h3 className="font-semibold">Manual Input</h3>
                <p className="text-sm text-gray-400 mt-1">
                  Enter details manually
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Voice Input Modal
  const VoiceInputModal = ({
    isOpen,
    onClose,
    transcript,
    isForSell = false,
  }) => {
    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-60 p-4">
        <div className="bg-gray-800 rounded-lg max-w-md w-full p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold flex items-center">
              <FiMic className="mr-2 text-blue-400" />
              {isForSell ? "Sell with Voice" : "Add Stock with Voice"}
            </h2>
            <button
              onClick={() => {
                stopVoiceRecognition();
                onClose();
              }}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <FiX size={24} />
            </button>
          </div>

          <div className="mb-6">
            <div className="bg-gray-900 rounded-lg p-4 min-h-[120px]">
              <p className="text-gray-300">
                {transcript || "Listening... Speak now..."}
              </p>
            </div>
            <div className="flex justify-center mt-4">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                <div
                  className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"
                  style={{ animationDelay: "0.2s" }}
                ></div>
                <div
                  className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"
                  style={{ animationDelay: "0.4s" }}
                ></div>
              </div>
            </div>
          </div>

          <div className="flex justify-between">
            <button
              onClick={stopVoiceRecognition}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center"
            >
              <FiStopCircle className="mr-2" />
              Stop
            </button>
            <button
              onClick={isForSell ? processSellVoiceInput : processVoiceInput}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
              disabled={!transcript.trim()}
            >
              <FiCheck className="mr-2" />
              Finish
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Camera Input Modal
  const CameraInputModal = ({ isOpen, onClose, image, isForSell = false }) => {
    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-60 p-4">
        <div className="bg-gray-800 rounded-lg max-w-md w-full p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold flex items-center">
              <FiCamera className="mr-2 text-green-400" />
              {isForSell ? "Sell with Camera" : "Add Stock with Camera"}
            </h2>
            <button
              onClick={() => {
                stopCamera(isForSell);
                onClose();
              }}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <FiX size={24} />
            </button>
          </div>

          <div className="mb-4 relative">
            {image ? (
              <div className="bg-gray-900 rounded-lg overflow-hidden">
                <img src={image} alt="Captured" className="w-full h-auto" />
              </div>
            ) : (
              <div className="bg-gray-900 rounded-lg overflow-hidden relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-64 object-cover"
                />
                <canvas ref={canvasRef} className="hidden" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="border-2 border-dashed border-white rounded-lg w-48 h-48"></div>
                </div>
              </div>
            )}
          </div>

          {isProcessingImage && (
            <div className="mb-4 text-center">
              <div className="inline-flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Processing image...
              </div>
            </div>
          )}

          <div className="flex justify-between">
            {!image ? (
              <button
                onClick={() => captureImage(isForSell)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
              >
                <FiCamera className="mr-2" />
                Capture
              </button>
            ) : (
              <button
                onClick={() =>
                  isForSell ? setSellCameraImage(null) : setCameraImage(null)
                }
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg"
              >
                Retake
              </button>
            )}
            {image && !isProcessingImage && (
              <button
                onClick={() => {
                  stopCamera(isForSell);
                  onClose();
                }}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center"
              >
                <FiCheck className="mr-2" />
                Continue
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 p-0 sm:p-6 bg-gray-900 text-white min-h-screen">
      <ToastContainer position="top-right" autoClose={5000} />

      {/* Input Method Modals */}
      <InputMethodModal
        isOpen={inputMethodModalOpen}
        onClose={() => setInputMethodModalOpen(false)}
        isForSell={false}
      />

      <InputMethodModal
        isOpen={sellMethodModalOpen}
        onClose={() => setSellMethodModalOpen(false)}
        isForSell={true}
      />

      <VoiceInputModal
        isOpen={isVoiceInputActive}
        onClose={() => {
          stopVoiceRecognition();
          setInputMethodModalOpen(true);
        }}
        transcript={voiceTranscript}
        isForSell={false}
      />

      <VoiceInputModal
        isOpen={isSellVoiceActive}
        onClose={() => {
          stopVoiceRecognition();
          setSellMethodModalOpen(true);
        }}
        transcript={sellVoiceTranscript}
        isForSell={true}
      />

      <CameraInputModal
        isOpen={isCameraActive}
        onClose={() => {
          stopCamera();
          setInputMethodModalOpen(true);
        }}
        image={cameraImage}
        isForSell={false}
      />

      <CameraInputModal
        isOpen={isSellCameraActive}
        onClose={() => {
          stopCamera(true);
          setSellMethodModalOpen(true);
        }}
        image={sellCameraImage}
        isForSell={true}
      />

      {/* Header with search and add button */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Stock Management</h1>
          <p className="text-gray-400">Manage your inventory stock levels</p>
        </div>
        <div className="flex flex-wrap gap-2 sm:gap-4">
          <button
            onClick={() => setViewMode(!viewMode)}
            className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-1.5 sm:px-4 sm:py-2 text-sm sm:text-base rounded-lg flex items-center gap-2"
          >
            {viewMode ? (
              <>
                <FiGrid className="text-base sm:text-lg" />
                <span>Grid View</span>
              </>
            ) : (
              <>
                <FiTable className="text-base sm:text-lg" />
                <span>Table View</span>
              </>
            )}
          </button>

          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className={`bg-gray-700 hover:bg-gray-600 text-white px-3 py-1.5 sm:px-4 sm:py-2 text-sm sm:text-base rounded-lg flex items-center gap-2 transition-opacity ${
              isRefreshing ? "opacity-70 cursor-not-allowed" : ""
            }`}
          >
            <FiRefreshCw
              className={`text-base sm:text-lg transition-transform ${
                isRefreshing ? "animate-spin" : ""
              }`}
            />
            <span>Refresh</span>
          </button>

          <button
            onClick={() => setInputMethodModalOpen(true)}
            disabled={isSubmittingStock}
            className={`bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 sm:px-4 sm:py-2 text-sm sm:text-base rounded-lg flex items-center gap-2 transition-opacity ${
              isSubmittingStock ? "opacity-70 cursor-not-allowed" : ""
            }`}
          >
            {isSubmittingStock ? (
              <svg
                className="animate-spin h-4 w-4 sm:h-5 sm:w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
            ) : (
              <>
                <FiPlus className="text-base sm:text-lg" />
              </>
            )}
            <span>{isSubmittingStock ? "Processing..." : "Add Stock"}</span>
          </button>
        </div>
      </div>

      {/* Stock Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stockStats.map((stat, index) => (
          <div key={index} className="bg-gray-800 rounded-lg p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-400 text-sm">{stat.title}</p>
                <h3 className="text-2xl font-semibold mt-1">
                  {stat.title === "Inventory Value"
                    ? formatRWF(stat.value)
                    : stat.value}
                </h3>
              </div>
              <div className="p-3 bg-gray-700 rounded-lg text-2xl">
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Search and filter bar */}
      <div className="bg-gray-800 rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by Product Name or SKU..."
              className="w-full bg-gray-700 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="relative">
            <select
              className="w-full bg-gray-700 rounded-lg px-4 py-2 pr-8 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filters.category}
              onChange={(e) =>
                setFilters({ ...filters, category: e.target.value })
              }
            >
              <option value="">All Categories</option>
              {categories.map((category, index) => (
                <option key={index} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
          <div className="relative">
            <select
              className="w-full bg-gray-700 rounded-lg px-4 py-2 pr-8 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filters.stockStatus}
              onChange={(e) =>
                setFilters({ ...filters, stockStatus: e.target.value })
              }
            >
              <option value="">All Stock Status</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
            </select>
            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Stock table/grid */}
      <div className="bg-gray-900 rounded-lg overflow-hidden">
        {loading ? (
          <LoadingSpinner />
        ) : filteredStocks.length === 0 ? (
          <EmptyState />
        ) : viewMode ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Stock-in date
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer"
                    onClick={() => requestSort("productName")}
                  >
                    <div className="flex items-center">
                      Product Name
                      {sortConfig.key === "productName" && (
                        <span className="ml-1">
                          {sortConfig.direction === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                    </div>
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer"
                    onClick={() => requestSort("category")}
                  >
                    <div className="flex items-center">
                      Category
                      {sortConfig.key === "category" && (
                        <span className="ml-1">
                          {sortConfig.direction === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                    </div>
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer"
                    onClick={() => requestSort("currentStock")}
                  >
                    <div className="flex items-center">
                      Current Stock
                      {sortConfig.key === "currentStock" && (
                        <span className="ml-1">
                          {sortConfig.direction === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                    </div>
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer"
                    onClick={() => requestSort("salePrice")}
                  >
                    <div className="flex items-center">
                      Unit Price (RWF)
                      {sortConfig.key === "salePrice" && (
                        <span className="ml-1">
                          {sortConfig.direction === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Total Value (RWF)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {filteredStocks.map((stock) => {
                  const latestEntry = getLatestStockEntry(stock);
                  const totalStock = getTotalCurrentStock(stock);
                  const minLevel = latestEntry?.minimumStockLevel || 0;

                  return (
                    <tr
                      key={stock._id}
                      className="hover:bg-gray-900/50 hover:cursor-pointer"
                      onClick={() => handleViewItem(stock)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        {latestEntry
                          ? new Date(latestEntry.createdAt).toLocaleString()
                          : "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {stock.productName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 text-xs rounded-full bg-blue-500/20 text-blue-400">
                          {stock.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            totalStock <= 0
                              ? "bg-red-500/20 text-red-400"
                              : totalStock < minLevel
                              ? "bg-yellow-500/20 text-yellow-400"
                              : "bg-green-500/20 text-green-400"
                          }`}
                        >
                          {totalStock} pcs
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {latestEntry ? formatRWF(latestEntry.salePrice) : "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {latestEntry
                          ? formatRWF(latestEntry.salePrice * totalStock)
                          : "N/A"}
                      </td>
                      <td className={`text-sm px-2 whitespace-nowrap`}>
                        <span
                          className={`px-4 py-1 rounded-xs ${
                            totalStock <= 0
                              ? "bg-red-500/20 text-red-500"
                              : totalStock < minLevel
                              ? "bg-yellow-500/20 text-yellow-500"
                              : "bg-green-500/20 text-green-500"
                          }`}
                        >
                          {totalStock <= 0
                            ? "Out of Stock"
                            : totalStock < minLevel
                            ? "Low Stock"
                            : "In Stock"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewItem(stock);
                            }}
                            className="text-blue-400 hover:text-blue-300 p-1 rounded-full hover:bg-blue-500/10"
                          >
                            <FiEye />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditItem(stock);
                            }}
                            className="text-yellow-400 hover:text-yellow-300 p-1 rounded-full hover:bg-yellow-500/10"
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (latestEntry) {
                                handleDeleteItem(latestEntry._id);
                              }
                            }}
                            className="text-red-400 hover:text-red-300 p-1 rounded-full hover:bg-red-500/10"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {filteredStocks.map((stock) => {
              const latestEntry = getLatestStockEntry(stock);
              const totalStock = getTotalCurrentStock(stock);
              const minLevel = latestEntry?.minimumStockLevel || 0;

              return (
                <div
                  key={stock._id}
                  className="bg-gray-800 border-1 border-gray-600 rounded-lg shadow-md overflow-hidden hover:shadow-lg transition duration-200 hover:cursor-pointer flex flex-col"
                  onClick={() => handleViewItem(stock)}
                  style={{ height: "300px" }}
                >
                  {/* Image Section */}
                  <div className="w-full h-[60%]">
                    <img
                      src={
                        stock.image && stock.image.trim() !== ""
                          ? stock.image
                          : "https://dummyimage.com/400x300/ccc/000&text=No+Image"
                      }
                      loading="lazy"
                      alt={stock.productName || "Product Image"}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Details Section */}
                  <div className="flex-1 p-4 flex flex-col justify-between bg-gray-900">
                    <div className="mb-2 text-sm text-gray-400">
                      {latestEntry
                        ? new Date(latestEntry.createdAt).toLocaleString()
                        : "N/A"}
                    </div>
                    <h3 className="text-base font-semibold text-white">
                      {stock.productName}
                    </h3>
                    <p className="text-xs text-blue-400">{stock.category}</p>

                    <div className="flex justify-between items-center text-xs text-gray-300 my-2">
                      <span>{totalStock} pcs</span>
                      <span>
                        {latestEntry ? formatRWF(latestEntry.salePrice) : "N/A"}
                      </span>
                    </div>

                    <div className="text-sm text-green-400">
                      Total:{" "}
                      {latestEntry
                        ? formatRWF(latestEntry.salePrice * totalStock)
                        : "N/A"}
                    </div>

                    <div className="my-2">
                      <span
                        className={`text-xs px-3 py-1 rounded-full ${
                          totalStock <= 0
                            ? "bg-red-500/20 text-red-500"
                            : totalStock < minLevel
                            ? "bg-yellow-500/20 text-yellow-400"
                            : "bg-green-500/20 text-green-500"
                        }`}
                      >
                        {totalStock <= 0
                          ? "Out of Stock"
                          : totalStock < minLevel
                          ? "Low Stock"
                          : "In Stock"}
                      </span>
                    </div>

                    <div className="flex justify-end space-x-2 mt-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewItem(stock);
                        }}
                        className="text-blue-400 hover:text-blue-300 p-1 rounded-full hover:bg-blue-500/10"
                      >
                        <FiEye />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditItem(stock);
                        }}
                        className="text-yellow-400 hover:text-yellow-300 p-1 rounded-full hover:bg-yellow-500/10"
                      >
                        <FiEdit2 />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (latestEntry) {
                            handleDeleteItem(latestEntry._id);
                          }
                        }}
                        className="text-red-400 hover:text-red-300 p-1 rounded-full hover:bg-red-500/10"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* View Modal with Animation */}
      {isViewModalOpen && selectedItem && (
        <div
          className={`fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 transition-all duration-300 ${
            isViewModalOpen ? "opacity-100 visible" : "opacity-0 invisible"
          }`}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsViewModalOpen(false);
            }
          }}
        >
          <div
            className={`bg-gray-800 border border-gray-700 rounded-lg max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col transform transition-all duration-300 ${
              isViewModalOpen
                ? "scale-100 opacity-100 translate-y-0"
                : "scale-95 opacity-0 translate-y-4"
            }`}
          >
            <div className="p-6 relative flex-shrink-0 border-b border-gray-700">
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors duration-200 hover:rotate-90 transform"
              >
                <FiX size={24} />
              </button>

              <h2 className="text-2xl font-bold mb-2 text-blue-500">
                {selectedItem.productName}
              </h2>
              <p className="text-gray-400 mb-1">
                SKU: {selectedItem.sku || "N/A"}
              </p>
              <p className="text-gray-400 mb-1">
                Category: {selectedItem.category}
              </p>
            </div>

            <div className="flex-grow overflow-hidden flex flex-col md:flex-row">
              {/* Left: Product description & summary */}
              <div className="p-6 w-full md:w-1/3 overflow-y-auto border-r border-gray-700">
                <h3 className="text-lg font-semibold mb-2">Description</h3>
                <p className="text-gray-300 mb-4">
                  {getLatestStockEntry(selectedItem)?.notes ||
                    "No description available"}
                </p>

                <div className="space-y-3 text-gray-300 text-sm">
                  <div>
                    <strong>Unit Cost:</strong>{" "}
                    {getLatestStockEntry(selectedItem)
                      ? formatRWF(getLatestStockEntry(selectedItem).costPrice)
                      : "N/A"}
                  </div>
                  <div>
                    <strong>Sale Price:</strong>{" "}
                    <span className="text-green-400">
                      {getLatestStockEntry(selectedItem)
                        ? formatRWF(getLatestStockEntry(selectedItem).salePrice)
                        : "N/A"}
                    </span>
                  </div>
                  <div>
                    <strong>Total Stock:</strong>{" "}
                    <span className="text-green-400">
                      {getTotalCurrentStock(selectedItem)}
                    </span>
                  </div>
                  <div>
                    <strong>Minimum Stock Level:</strong>{" "}
                    {getLatestStockEntry(selectedItem)?.minimumStockLevel ||
                      "N/A"}
                  </div>
                  <div>
                    <strong>Total Batches:</strong>{" "}
                    <span className="text-blue-400">
                      {selectedItem.stockins?.length || 0}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Batch list and controls */}
              <div className="flex-grow flex flex-col p-6 overflow-hidden">
                {/* Filters */}
                <div className="flex flex-col md:flex-row gap-3 mb-4 items-center">
                  <input
                    type="text"
                    placeholder="Search by cost or sale price"
                    value={searchBatchPrice}
                    onChange={(e) => setSearchBatchPrice(e.target.value)}
                    className="px-3 py-1 rounded bg-gray-700 text-white placeholder-gray-400 w-full md:w-1/3"
                  />

                  <div className="flex items-center gap-2 text-gray-400 text-sm">
                    <label
                      htmlFor="batchDateFrom"
                      className="whitespace-nowrap"
                    >
                      From:
                    </label>
                    <input
                      type="date"
                      id="batchDateFrom"
                      value={filterBatchDateFrom}
                      onChange={(e) => setFilterBatchDateFrom(e.target.value)}
                      className="bg-gray-700 rounded px-2 py-1 text-white"
                    />

                    <label htmlFor="batchDateTo" className="whitespace-nowrap">
                      To:
                    </label>
                    <input
                      type="date"
                      id="batchDateTo"
                      value={filterBatchDateTo}
                      onChange={(e) => setFilterBatchDateTo(e.target.value)}
                      className="bg-gray-700 rounded px-2 py-1 text-white"
                    />
                    <button
                      disabled={selectedBatchIds.size < 2}
                      onClick={() => {
                        const selected = Array.from(selectedBatchIds).map(
                          (id) => batches.find((b) => b._id === id)
                        );
                        setBatchesToMerge(selected);
                        setIsMergeModalOpen(true);
                      }}
                      className={`${
                        selectedBatchIds.size < 2
                          ? "bg-gray-600 cursor-not-allowed"
                          : "bg-purple-600 hover:bg-purple-700"
                      } text-white px-4 py-2 rounded-lg flex items-center transition`}
                    >
                      Merge Batches
                    </button>
                  </div>
                </div>

                {/* Batch List */}
                <div className="flex-grow overflow-y-auto space-y-4 bg-gray-900 p-3 rounded-md border border-gray-700">
                  {selectedItem.stockins && selectedItem.stockins.length > 0 ? (
                    selectedItem.stockins
                      .sort(
                        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
                      )
                      .map((batch, index) => {
                        const isSelected = selectedBatchIds.has(batch._id);
                        const inputQty = sellQuantities[batch._id] || 0;
                        const effectiveStock = batch.currentStock - inputQty;

                        const toggleSelect = (id) => {
                          setSelectedBatchIds((prev) => {
                            const updated = new Set(prev);
                            if (updated.has(id)) {
                              updated.delete(id);
                            } else {
                              updated.add(id);
                            }
                            return updated;
                          });
                        };

                        return (
                          <div
                            key={batch._id}
                            className={`group relative bg-gray-800 p-3 rounded-md border transition-all hover:shadow-lg ${
                              index === 0
                                ? "border-blue-500 border-2"
                                : "border-gray-700"
                            } ${isSelected ? "ring-2 ring-blue-400" : ""}`}
                          >
                            {/* Latest badge */}
                            {index === 0 && (
                              <div className="absolute -top-2 -right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                                Latest
                              </div>
                            )}

                            {/* Hover Checkbox */}
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelect(batch._id)}
                              className="absolute top-2 left-2 z-10 w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                            />

                            {/* Hover Delete */}
                            <FiTrash2
                              onClick={async () => {
                                if (
                                  window.confirm(
                                    "Are you sure you want to delete this batch?"
                                  )
                                ) {
                                  await deleteBatch(batch._id);
                                }
                              }}
                              className="absolute top-2 right-2 z-10 text-xl w-8 h-8 p-2 rounded-full bg-red-500/15 text-red-500 hover:bg-red-500 hover:text-white opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                            />

                            {/* Top Metadata */}
                            <div className="flex justify-between mb-2 text-gray-400 text-sm font-semibold pt-6">
                              <span>
                                Batch #{batch._id.slice(-6).toUpperCase()}
                              </span>
                              <span
                                className={`${
                                  effectiveStock <= 0
                                    ? "text-red-500"
                                    : effectiveStock <
                                      (batch.minimumStockLevel || 0)
                                    ? "text-yellow-500"
                                    : "text-green-500"
                                }`}
                              >
                                {effectiveStock <= 0
                                  ? "Out of Stock"
                                  : effectiveStock <
                                    (batch.minimumStockLevel || 0)
                                  ? "Low Stock"
                                  : "In Stock"}
                              </span>
                            </div>

                            {/* Info Grid */}
                            <div className="grid grid-cols-2 gap-4 text-sm text-gray-300 mb-2">
                              <div>
                                Cost Price: {formatRWF(batch.costPrice)}
                              </div>
                              <div>
                                Sale Price: {formatRWF(batch.salePrice)}
                              </div>
                              <div>
                                Quantity:{" "}
                                <span
                                  className={`${
                                    effectiveStock <= 0
                                      ? "text-red-400 font-bold"
                                      : ""
                                  }`}
                                >
                                  {batch.currentStock}
                                </span>
                              </div>
                              <div>
                                Min Stock Level:{" "}
                                {batch.minimumStockLevel || "N/A"}
                              </div>
                              <div className="col-span-2">
                                Notes: {batch.notes || "No notes"}
                              </div>
                              <div className="col-span-2 text-xs text-gray-400">
                                Created on:{" "}
                                {new Date(batch.createdAt).toLocaleDateString()}
                              </div>
                            </div>

                            {/* Hover Edit Button */}
                            <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex space-x-2">
                              <button
                                onClick={() => {
                                  setBatchToEdit(batch);
                                  setIsEditOpen(true);
                                }}
                                className="text-yellow-400 hover:text-yellow-300 text-sm px-2 py-1 rounded bg-gray-700/50 hover:bg-gray-700"
                              >
                                Edit
                              </button>
                            </div>
                          </div>
                        );
                      })
                  ) : (
                    <p className="text-gray-500 text-center">
                      No batches found for this product.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="p-6 flex justify-end gap-4 flex-shrink-0 border-t border-gray-700">
              <button
                onClick={() => {
                  const latestEntry = getLatestStockEntry(selectedItem);
                  if (latestEntry) {
                    handleDeleteItem(latestEntry._id);
                  }
                }}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
              >
                <FiTrash2 className="inline mr-2" /> Delete Latest
              </button>
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setTimeout(() => {
                    handleEditItem(selectedItem);
                  }, 150);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
              >
                <FiEdit2 className="inline mr-2" /> Edit
              </button>
              <button
                disabled={selectedBatchIds.size === 0}
                onClick={() => {
                  const selectedId = Array.from(selectedBatchIds)[0];
                  const selectedBatch = selectedItem.stockins?.find(
                    (b) => b._id === selectedId
                  );
                  if (selectedBatch) {
                    // Create proper data structure
                    const productData = {
                      // Product information
                      _id: selectedItem._id,
                      productId: selectedItem._id,
                      productName: selectedItem.productName,
                      category: selectedItem.category,
                      sku: selectedItem.sku,

                      // Batch information (this is what we're selling from)
                      batchId: selectedBatch._id, // Keep the batch ID separate
                      currentStock: selectedBatch.currentStock, // Available quantity from THIS batch
                      costPrice: selectedBatch.costPrice,
                      salePrice: selectedBatch.salePrice,
                      minimumStockLevel: selectedBatch.minimumStockLevel,
                      notes: selectedBatch.notes,
                      createdAt: selectedBatch.createdAt,
                    };
                    setProductToSell(productData);
                    setIsSellOpen(true);
                  }
                }}
                className={`${
                  selectedBatchIds.size === 0
                    ? "bg-gray-600 cursor-not-allowed"
                    : "bg-green-600 hover:bg-green-700"
                } text-white px-4 py-2 rounded-lg flex items-center transition`}
              >
                <FiShoppingCart className="inline mr-2" /> Sell Selected
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Stock Modal with Animation */}
      {isEditModalOpen && selectedItem && (
        <div
          className={`fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 transition-all duration-300 ${
            isEditModalOpen ? "opacity-100 visible" : "opacity-0 invisible"
          }`}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsEditModalOpen(false);
            }
          }}
        >
          <div
            className={`bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto transform transition-all duration-300 ${
              isEditModalOpen
                ? "scale-100 opacity-100 translate-y-0"
                : "scale-95 opacity-0 translate-y-4"
            }`}
          >
            <div className="p-6">
              <div className="flex justify-between items-start">
                <h2 className="text-xl font-bold">
                  Edit Latest Entry for {selectedItem.productName}
                </h2>
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  className="text-gray-400 hover:text-white transition-colors duration-200 hover:rotate-90 transform"
                >
                  <FiX size={24} />
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Product Details */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Product Information</h3>

                  <div>
                    <label className="block text-sm text-gray-400 mb-1">
                      Product Name
                    </label>
                    <p className="bg-gray-700 rounded-lg px-4 py-2">
                      {selectedItem.productName}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-1">
                      Category
                    </label>
                    <p className="bg-gray-700 rounded-lg px-4 py-2">
                      {selectedItem.category}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-1">
                      SKU
                    </label>
                    <p className="bg-gray-700 rounded-lg px-4 py-2">
                      {selectedItem.sku}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Total Stock
                      </label>
                      <p className="bg-gray-700 rounded-lg px-4 py-2">
                        {getTotalCurrentStock(selectedItem)}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Latest Min Level
                      </label>
                      <p className="bg-gray-700 rounded-lg px-4 py-2">
                        {getLatestStockEntry(selectedItem)?.minimumStockLevel ||
                          "N/A"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Edit Form */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">
                    Update Latest Stock Entry
                  </h3>

                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">
                          Cost Price (RWF)
                        </label>
                        <input
                          type="number"
                          className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={
                            getLatestStockEntry(selectedItem)?.costPrice || ""
                          }
                          onChange={(e) => {
                            const latestEntry =
                              getLatestStockEntry(selectedItem);
                            if (latestEntry) {
                              const updatedStockIns = selectedItem.stockins.map(
                                (stockin) =>
                                  stockin._id === latestEntry._id
                                    ? {
                                        ...stockin,
                                        costPrice: Number(e.target.value),
                                      }
                                    : stockin
                              );
                              setSelectedItem({
                                ...selectedItem,
                                stockins: updatedStockIns,
                              });
                            }
                          }}
                          min="0"
                          step="any"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">
                          Sale Price (RWF)
                        </label>
                        <input
                          type="number"
                          className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={
                            getLatestStockEntry(selectedItem)?.salePrice || ""
                          }
                          onChange={(e) => {
                            const latestEntry =
                              getLatestStockEntry(selectedItem);
                            if (latestEntry) {
                              const updatedStockIns = selectedItem.stockins.map(
                                (stockin) =>
                                  stockin._id === latestEntry._id
                                    ? {
                                        ...stockin,
                                        salePrice: Number(e.target.value),
                                      }
                                    : stockin
                              );
                              setSelectedItem({
                                ...selectedItem,
                                stockins: updatedStockIns,
                              });
                            }
                          }}
                          min="0"
                          step="any"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">
                          Current Stock Amount
                        </label>
                        <input
                          type="number"
                          className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={
                            getLatestStockEntry(selectedItem)?.currentStock ||
                            ""
                          }
                          onChange={(e) => {
                            const latestEntry =
                              getLatestStockEntry(selectedItem);
                            if (latestEntry) {
                              const updatedStockIns = selectedItem.stockins.map(
                                (stockin) =>
                                  stockin._id === latestEntry._id
                                    ? {
                                        ...stockin,
                                        currentStock: Number(e.target.value),
                                      }
                                    : stockin
                              );
                              setSelectedItem({
                                ...selectedItem,
                                stockins: updatedStockIns,
                              });
                            }
                          }}
                          min="0"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">
                          Min Stock Level
                        </label>
                        <input
                          type="number"
                          className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={
                            getLatestStockEntry(selectedItem)
                              ?.minimumStockLevel || ""
                          }
                          onChange={(e) => {
                            const latestEntry =
                              getLatestStockEntry(selectedItem);
                            if (latestEntry) {
                              const updatedStockIns = selectedItem.stockins.map(
                                (stockin) =>
                                  stockin._id === latestEntry._id
                                    ? {
                                        ...stockin,
                                        minimumStockLevel: Number(
                                          e.target.value
                                        ),
                                      }
                                    : stockin
                              );
                              setSelectedItem({
                                ...selectedItem,
                                stockins: updatedStockIns,
                              });
                            }
                          }}
                          min="0"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">
                          Total Cost (RWF)
                        </label>
                        <p className="bg-gray-700 rounded-lg px-4 py-2 font-medium">
                          {formatRWF(
                            (getLatestStockEntry(selectedItem)?.currentStock ||
                              0) *
                              (getLatestStockEntry(selectedItem)?.costPrice ||
                                0)
                          )}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">
                          Total Sale Value (RWF)
                        </label>
                        <p className="bg-gray-700 rounded-lg px-4 py-2 font-medium text-green-400">
                          {formatRWF(
                            (getLatestStockEntry(selectedItem)?.currentStock ||
                              0) *
                              (getLatestStockEntry(selectedItem)?.salePrice ||
                                0)
                          )}
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Notes
                      </label>
                      <textarea
                        className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={getLatestStockEntry(selectedItem)?.notes || ""}
                        onChange={(e) => {
                          const latestEntry = getLatestStockEntry(selectedItem);
                          if (latestEntry) {
                            const updatedStockIns = selectedItem.stockins.map(
                              (stockin) =>
                                stockin._id === latestEntry._id
                                  ? { ...stockin, notes: e.target.value }
                                  : stockin
                            );
                            setSelectedItem({
                              ...selectedItem,
                              stockins: updatedStockIns,
                            });
                          }
                        }}
                        rows="3"
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end gap-3">
                    <button
                      onClick={() => setIsEditModalOpen(false)}
                      className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                      onClick={handleSaveChanges}
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Stock Modal with Animation */}
      {isAddModalOpen && (
        <div
          className={`fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 transition-all duration-300 ${
            isAddModalOpen ? "opacity-100 visible" : "opacity-0 invisible"
          }`}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsAddModalOpen(false);
            }
          }}
        >
          <div
            className={`bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto transform transition-all duration-300 ${
              isAddModalOpen
                ? "scale-100 opacity-100 translate-y-0"
                : "scale-95 opacity-0 translate-y-4"
            }`}
          >
            <div className="p-6">
              <div className="flex justify-between items-start">
                <h2 className="text-xl font-bold">Add Stock</h2>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="text-gray-400 hover:text-white transition-colors duration-200 hover:rotate-90 transform"
                >
                  <FiX size={24} />
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Product Details */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Selected Product</h3>

                  {newStock.product ? (
                    <>
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">
                          Product Name
                        </label>
                        <p className="bg-gray-700 rounded-lg px-4 py-2">
                          {products.find((p) => p._id === newStock.product)
                            ?.productName || "Not selected"}
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm text-gray-400 mb-1">
                          Category
                        </label>
                        <p className="bg-gray-700 rounded-lg px-4 py-2">
                          {products.find((p) => p._id === newStock.product)
                            ?.category || "Not selected"}
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm text-gray-400 mb-1">
                          SKU
                        </label>
                        <p className="bg-gray-700 rounded-lg px-4 py-2">
                          {products.find((p) => p._id === newStock.product)
                            ?.sku || "Not selected"}
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm text-gray-400 mb-1">
                          Current Total Stock
                        </label>
                        <p className="bg-gray-700 rounded-lg px-4 py-2">
                          {(() => {
                            const existingStock = stocks.find(
                              (s) => s._id === newStock.product
                            );
                            return existingStock
                              ? getTotalCurrentStock(existingStock)
                              : 0;
                          })()}
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="text-gray-400 italic">
                      No product selected
                    </div>
                  )}
                </div>

                {/* Add Form */}
                <form onSubmit={handleAddStock} className="space-y-4">
                  <h3 className="text-lg font-semibold">Stock Information</h3>

                  <div>
                    <label className="block text-sm text-gray-400 mb-1">
                      Select Product *
                    </label>
                    <select
                      className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={newStock.product}
                      onChange={(e) => {
                        const selectedProduct = products.find(
                          (p) => p._id === e.target.value
                        );
                        setNewStock({
                          ...newStock,
                          product: e.target.value,
                          costPrice: selectedProduct?.costPrice || "",
                          salePrice: selectedProduct?.salePrice || "",
                        });
                      }}
                      required
                    >
                      <option value="">-- Select Product --</option>
                      {products.map((product) => (
                        <option key={product._id} value={product._id}>
                          {product.productName} ({product.category}) -{" "}
                          {product.sku}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Cost Price (RWF) *
                      </label>
                      <input
                        type="number"
                        className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={newStock.costPrice}
                        onChange={(e) =>
                          setNewStock({
                            ...newStock,
                            costPrice: e.target.value,
                            totalCostPrice:
                              e.target.value * (newStock.currentStock || 0),
                          })
                        }
                        min="0"
                        step="any"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Sale Price (RWF) *
                      </label>
                      <input
                        type="number"
                        className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={newStock.salePrice}
                        onChange={(e) =>
                          setNewStock({
                            ...newStock,
                            salePrice: e.target.value,
                            totalSalePrice:
                              e.target.value * (newStock.currentStock || 0),
                          })
                        }
                        min="0"
                        step="any"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Amount to Add *
                      </label>
                      <input
                        type="number"
                        className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={newStock.currentStock}
                        onChange={(e) =>
                          setNewStock({
                            ...newStock,
                            currentStock: e.target.value,
                            totalCostPrice:
                              e.target.value * (newStock.costPrice || 0),
                            totalSalePrice:
                              e.target.value * (newStock.salePrice || 0),
                          })
                        }
                        min="1"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Min Stock Alert *
                      </label>
                      <input
                        type="number"
                        className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={newStock.minimumStockLevel}
                        onChange={(e) =>
                          setNewStock({
                            ...newStock,
                            minimumStockLevel: e.target.value,
                          })
                        }
                        min="1"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Total Cost (RWF)
                      </label>
                      <input
                        type="text"
                        name="totalCost"
                        value={formatRWF(
                          (newStock.currentStock || 0) *
                            (newStock.costPrice || 0)
                        )}
                        readOnly
                        className="bg-gray-700 rounded-lg px-4 py-2 font-medium text-white w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Total Sale Value (RWF)
                      </label>
                      <input
                        type="text"
                        name="totalSaleValue"
                        value={formatRWF(
                          (newStock.currentStock || 0) *
                            (newStock.salePrice || 0)
                        )}
                        readOnly
                        className="bg-gray-700 rounded-lg px-4 py-2 font-medium text-green-400 w-full"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-1">
                      Date *
                    </label>
                    <input
                      type="date"
                      className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={
                        newStock.createdAt ||
                        new Date().toISOString().split("T")[0]
                      }
                      onChange={(e) =>
                        setNewStock({ ...newStock, createdAt: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-1">
                      Notes
                    </label>
                    <textarea
                      className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={newStock.notes}
                      onChange={(e) =>
                        setNewStock({ ...newStock, notes: e.target.value })
                      }
                      rows="3"
                      placeholder="Add any notes about this stock entry..."
                    />
                  </div>

                  <div className="mt-6 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsAddModalOpen(false)}
                      className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingStock}
                      className={`bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                        isSubmittingStock ? "opacity-70 cursor-not-allowed" : ""
                      }`}
                    >
                      {isSubmittingStock ? (
                        <>
                          <svg
                            className="animate-spin h-4 w-4 text-white"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                              fill="none"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8v8H4z"
                            />
                          </svg>
                          Adding...
                        </>
                      ) : (
                        <>
                          <FiPlus /> Add Stock
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sell Product Modal */}
      {isSellOpen && (
        <SellProductModal
          product={productToSell}
          onClose={() => setIsSellOpen(false)}
        />
      )}

      {/* Edit Batch Modal */}
      {isEditOpen && batchToEdit && (
        <EditBatchModal
          batch={batchToEdit}
          onClose={() => setIsEditOpen(false)}
          onUpdate={handleUpdateBatch}
        />
      )}

      {/* Merge Batch Modal */}
      {isMergeModalOpen && batchesToMerge.length > 0 && (
        <MergeBatchModal
          batches={batchesToMerge}
          onClose={() => setIsMergeModalOpen(false)}
          onMerge={handleMerge}
        />
      )}
    </div>
  );
};

export default Stock;
