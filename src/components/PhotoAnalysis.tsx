import React, { useState, useRef, useEffect } from "react";
import {
  Camera,
  X,
  Leaf,
  Upload,
  ChevronDown,
  ChevronUp,
  Volume2,
  Pause,
  Play,
} from "lucide-react";

export default function PhotoAnalysis() {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [openSection, setOpenSection] = useState<string | null>(null);
  const [ttsStatus, setTtsStatus] = useState<"idle" | "playing" | "paused">(
    "idle"
  );
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ---- CAMERA CONTROL ----
  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      setStream(mediaStream);
      setShowCamera(true);
    } catch (err) {
      console.error("Camera access failed", err);
      fileInputRef.current?.click();
    }
  };

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(console.error);
    }
  }, [stream]);

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      setStream(null);
    }
    setShowCamera(false);
  };

  const takePicture = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageDataUrl = canvas.toDataURL("image/jpeg");
    setCapturedImage(imageDataUrl);
    stopCamera();
    analyzeImage(imageDataUrl);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = ev.target?.result as string;
      setCapturedImage(img);
      analyzeImage(img);
    };
    reader.readAsDataURL(file);
  };

  // ---- SMART ANALYSIS SIMULATION ----
  const analyzeImage = (image: string) => {
    setAnalyzing(true);
    setTimeout(() => {
      const result = {
        title: "Smart Crop Diagnosis",
        crop: "Rice / Paddy",
        disease: "Rice Blast",
        commonName: "Rice Blast / Leaf Blast",
        scientificName: "Magnaporthe oryzae",
        symptoms: [
          "Diamond or spindle-shaped gray spots with brown borders on leaves.",
          "Severe infection leads to drying and leaf death.",
          "Neck blast appears on panicle neck, causing unfilled grains.",
        ],
        spread:
          "Airborne spores, rain splash, and infected seeds are primary carriers.",
        organicSolutions: [
          {
            name: "Neem oil spray",
            content: `Ingredients: 5 kg of fresh, shade-dried neem kernels, 10 liters of water, 100 g of neutral soap (e.g., khadi soap).
Preparation: Gently pound the neem kernels to get a coarse powder. Do not crush excessively, as this can release the oil.
Put the powder in a muslin cloth pouch and soak it overnight in 10 liters of water.
In the morning, squeeze and knead the pouch to extract the milky-white liquid.
Dissolve 100 g of soap in a small amount of warm water and add it to the neem extract. This acts as an emulsifier and sticker.
Dilute the mixture with more water to make 100 liters of 5% NSKE spray.
Application: Spray directly into the maize whorl, preferably in the late afternoon, as sunlight can degrade the active compounds.`,
          },
          {
            name: "Garlic and Chilli spray",
            content: `Ingredients: 100 g garlic, 50 g chili peppers, 10 ml mild liquid soap, and 1 liter of water.
Preparation: Crush the garlic and chili peppers and mix with a little water.
Strain the mixture through a muslin cloth.
Add the liquid soap to the strained liquid and dilute with water.
Application: Spray on affected plants to repel pests, especially aphids.`,
          },
        ],
        traditionalSolutions: [
          {
            name: "Tulsi and Bael",
            content:
              "When sprayed on infected fields, they can lead to significant recovery.",
          },
          {
            name: "Cow's urine",
            content:
              "Soaking paddy seeds in diluted cow's urine before sowing is a traditional practice believed to reduce the incidence of rice blast and leaf spot diseases.",
          },
        ],
        causes: [
          "High humidity, frequent rain, and prolonged leaf wetness are ideal for the fungus to infect and spread.",
          "Humidity: High relative humidity (90% and above) and wet leaves.",
          "Temperature: Optimal growth occurs between 25-28°C.",
          "Weather: Cloudy skies and frequent rainfall.",
          "Soil Fertility: High nitrogen levels, particularly from ammonium sulfate, promote the disease.",
        ],
        preventiveMeasures: [
          "Remove crop residues and weeds.",
          "Maintain proper water management (avoid water stress).",
          "Ensure proper plant spacing for air circulation.",
          "Timely sowing to avoid peak disease conditions.",
          "Apply organic/bioagents (Neem, Panchagavya, Trichoderma).",
          "Regular monitoring and remove infected plants.",
        ],
      };
      setAnalysisResult(result);
      setAnalyzing(false);
    }, 1500);
  };

  const retakePhoto = () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setTtsStatus("idle");
    setCapturedImage(null);
    setAnalysisResult(null);
  };

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

  // ---- TTS ----
  const toggleTTS = () => {
    if (!analysisResult) return;
    if (!("speechSynthesis" in window)) return alert("Browser not supported");

    if (ttsStatus === "playing") {
      window.speechSynthesis.pause();
      setTtsStatus("paused");
      return;
    }
    if (ttsStatus === "paused") {
      window.speechSynthesis.resume();
      setTtsStatus("playing");
      return;
    }

    const text = `
Crop: ${analysisResult.crop}
Disease: ${analysisResult.disease}
Common Name: ${analysisResult.commonName}
Scientific Name: ${analysisResult.scientificName}
Symptoms: ${analysisResult.symptoms.join("; ")}
Organic Solutions: ${analysisResult.organicSolutions.map(
      (o: any) => o.name + ": " + o.content
    )}
Traditional Solutions: ${analysisResult.traditionalSolutions.map(
      (t: any) => t.name + ": " + t.content
    )}
Causes: ${analysisResult.causes.join("; ")}
Preventive Measures: ${analysisResult.preventiveMeasures.join("; ")}
    `;

    const utter = new SpeechSynthesisUtterance(text);
    utter.onstart = () => setTtsStatus("playing");
    utter.onend = () => setTtsStatus("idle");
    utterRef.current = utter;
    window.speechSynthesis.speak(utter);
  };

  // ---- CAMERA VIEW ----
  if (showCamera) {
    return (
      <div className="fixed inset-0 bg-black z-50">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />
        <canvas ref={canvasRef} className="hidden" />
        <div className="absolute inset-0 flex flex-col">
          <div className="flex justify-between items-center p-4 pt-12">
            <button
              onClick={stopCamera}
              className="w-12 h-12 bg-black bg-opacity-60 rounded-full flex items-center justify-center"
            >
              <X size={24} color="white" />
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center">
            <div className="bg-black bg-opacity-50 px-6 py-3 rounded-full">
              <p className="text-white text-center">Align the plant at center</p>
            </div>
          </div>
          <div className="pb-8 flex justify-center">
            <button
              onClick={takePicture}
              className="w-20 h-20 bg-white rounded-full flex items-center justify-center border-4 border-white border-opacity-50 active:scale-95 transition-transform"
            >
              <div className="w-16 h-16 bg-green-600 rounded-full"></div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---- LOADING VIEW ----
  if (capturedImage && analyzing) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center relative">
        <img
          src={capturedImage}
          alt="Captured"
          className="w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-80">
          <div className="text-center">
            <Leaf
              size={50}
              className="text-green-600 mx-auto mb-4 animate-pulse"
            />
            <h2 className="text-2xl font-semibold text-green-700">
              Analyzing your crop...
            </h2>
            <p className="text-gray-600">Please wait a few moments</p>
          </div>
        </div>
      </div>
    );
  }

  // ---- ANALYSIS RESULT VIEW ----
  if (analysisResult) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-3xl mx-auto">
          {/* Crop Image */}
          <div className="relative rounded-lg overflow-hidden border border-gray-200 shadow-lg hover:scale-[1.01] transition-transform">
            <img
              src={capturedImage!}
              alt="Analyzed"
              className="w-full h-64 object-contain bg-gray-100"
            />
            <button
              onClick={retakePhoto}
              className="absolute top-2 right-2 bg-white p-2 rounded-full shadow hover:bg-gray-100"
            >
              <X size={20} />
            </button>
          </div>

          {/* Voice Button below image */}
          <div className="flex justify-center mt-3">
            <button
              onClick={toggleTTS}
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-full shadow hover:bg-green-700 transition"
            >
              {ttsStatus === "playing"
                ? <>
                    <Pause size={18} /> Pause
                  </>
                : ttsStatus === "paused"
                ? <>
                    <Play size={18} /> Resume
                  </>
                : <>
                    <Volume2 size={18} /> Listen
                  </>}
            </button>
          </div>

          <div className="max-w-2xl mx-auto p-6 space-y-6">
            <h2 className="text-2xl font-bold text-green-700">
              🌾 {analysisResult.title}
            </h2>

            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 space-y-2">
              <p>
                <strong>Crop:</strong> {analysisResult.crop}
              </p>
              <p>
                <strong>Disease:</strong> {analysisResult.disease}
              </p>
              <p>
                <strong>Common Name:</strong> {analysisResult.commonName}
              </p>
              <p>
                <strong>Scientific Name:</strong> {analysisResult.scientificName}
              </p>
            </div>

            {/* Collapsible sections */}
            {[
              {
                key: "symptoms",
                title: "Symptoms",
                content: analysisResult.symptoms,
              },
              {
                key: "spread",
                title: "Mode of Spread",
                content: [analysisResult.spread],
              },
              {
                key: "organicSolutions",
                title: "Organic Solutions",
                content: analysisResult.organicSolutions,
              },
              {
                key: "traditionalSolutions",
                title: "Traditional Solutions",
                content: analysisResult.traditionalSolutions,
              },
              {
                key: "causes",
                title: "Causes of the Problem",
                content: analysisResult.causes,
              },
              {
                key: "preventiveMeasures",
                title: "Preventive Measures",
                content: analysisResult.preventiveMeasures,
              },
            ].map((section) => (
              <div
                key={section.key}
                className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm"
              >
                <button
                  className="w-full flex justify-between items-center px-4 py-3 text-left font-semibold text-green-700 hover:bg-green-50 transition"
                  onClick={() => toggleSection(section.key)}
                >
                  {section.title}
                  {openSection === section.key ? (
                    <ChevronUp size={20} />
                  ) : (
                    <ChevronDown size={20} />
                  )}
                </button>
                {openSection === section.key && (
                  <div className="px-5 pb-4 text-gray-700 text-sm space-y-2 animate-fadeIn">
                    {section.key === "organicSolutions" ||
                    section.key === "traditionalSolutions"
                      ? section.content.map((item: any, i: number) => (
                          <div key={i} className="mt-2">
                            <p className="font-semibold text-green-600">
                              {i + 1}. {item.name}
                            </p>
                            <p
                              className="whitespace-pre-line mt-1"
                              dangerouslySetInnerHTML={{
                                __html: item.content
                                  .replace(
                                    /(Ingredients:)/g,
                                    '<span class="font-semibold text-green-600">Ingredients:</span>'
                                  )
                                  .replace(
                                    /(Preparation:)/g,
                                    '<span class="font-semibold text-green-600">Preparation:</span>'
                                  )
                                  .replace(
                                    /(Application:)/g,
                                    '<span class="font-semibold text-green-600">Application:</span>'
                                  )
                                  .replace(
                                    /(Content:)/g,
                                    '<span class="font-semibold text-green-600">Content:</span>'
                                  ),
                              }}
                            />
                          </div>
                        ))
                      : section.content.map((item: string, i: number) => (
                          <p key={i}>• {item}</p>
                        ))}
                  </div>
                )}
              </div>
            ))}

          </div>
        </div>
      </div>
    );
  }

  // ---- DEFAULT HOME ----
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-green-700 text-white px-6 pt-14 pb-8 text-center">
        <h1 className="text-3xl font-bold mb-2">AI Photo Crop Analysis</h1>
        <p className="text-green-100">
          Capture or upload a photo for instant smart diagnosis
        </p>
      </div>

      <div className="max-w-md mx-auto p-6 space-y-8">
        <div className="text-center">
          <Leaf size={120} className="text-green-500 mx-auto opacity-80" />
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-green-700 mb-4">
            How It Works
          </h2>
          <ul className="space-y-2 text-gray-700">
            <li>1️⃣ Capture a clear photo of your plant</li>
            <li>2️⃣ AI diagnoses diseases and stress levels</li>
            <li>3️⃣ Get accurate organic and traditional solutions</li>
          </ul>
        </div>

        <div className="space-y-4">
          <button
            onClick={startCamera}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold transition flex items-center justify-center gap-2"
          >
            <Camera size={22} /> Open Camera
          </button>

          <div className="text-center text-gray-500">or</div>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 rounded-lg font-semibold transition flex items-center justify-center gap-2"
          >
            <Upload size={22} /> Upload Photo
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>
      </div>
    </div>
  );
}
