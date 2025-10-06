import React, { useState, useRef, useEffect } from 'react';
import { Camera, X, Leaf, Upload, Volume2, Pause, Play } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

type TtsStatus = 'idle' | 'playing' | 'paused';

export default function PhotoAnalysis() {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [ttsStatus, setTtsStatus] = useState<TtsStatus>('idle');
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null);

  // ---- Camera ----
  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      setStream(mediaStream);
      setShowCamera(true);
    } catch (err) {
      console.error('Camera access failed', err);
      fileInputRef.current?.click();
    }
  };

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream as any;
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
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageDataUrl = canvas.toDataURL('image/jpeg');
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

  // ---- Simulated Analysis ----
  const analyzeImage = (image: string) => {
    setAnalyzing(true);
    setTimeout(async () => {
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
        spread: "Airborne spores, rain splash, and infected seeds.",
        organicSolutions: [
          {
            name: "Neem Oil Spray",
            content: `Ingredients: 5 kg of fresh, shade-dried neem kernels, 10 liters of water, 100 g of neutral soap (e.g., khadi soap).
Preparation:
• Gently pound the neem kernels to get a coarse powder. Do not crush excessively, as this can release the oil.
• Put the powder in a muslin cloth pouch and soak it overnight in 10 liters of water.
• In the morning, squeeze and knead the pouch to extract the milky-white liquid.
• Dissolve 100 g of soap in warm water and add it to the neem extract. This acts as an emulsifier and sticker.
• Dilute with water to make 100 liters of 5% NSKE spray.
Application: Spray directly on the crop in late afternoon.`,
          },
          {
            name: "Garlic and Chilli Spray",
            content: `Ingredients: 100 g garlic, 50 g chili peppers, 10 ml mild liquid soap, and 1 liter of water.
Preparation:
• Crush the garlic and chili peppers and mix with a little water.
• Strain the mixture and add liquid soap.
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
            name: "Cow’s Urine",
            content:
              "Soaking paddy seeds in diluted cow's urine before sowing helps reduce rice blast and leaf spot diseases.",
          },
        ],
        problemCause: `High humidity, frequent rain, and prolonged leaf wetness help the fungus spread.
• Humidity: 90%+
• Temperature: 25–28°C
• Weather: Cloudy skies and frequent rainfall
• Soil Fertility: High nitrogen (especially ammonium sulfate) promotes the disease.`,
        preventiveMeasures: [
          "Remove crop residues and weeds.",
          "Maintain proper water management (avoid stress).",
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
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setTtsStatus('idle');
    setCapturedImage(null);
    setAnalysisResult(null);
  };

  // ---- UI ----
  if (showCamera) {
    return (
      <div className="fixed inset-0 bg-black z-50">
        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
        <canvas ref={canvasRef} className="hidden" />
        <div className="absolute inset-0 flex flex-col">
          <div className="flex justify-between items-center p-4 pt-12">
            <button
              onClick={stopCamera}
              className="w-12 h-12 bg-black bg-opacity-50 rounded-full flex items-center justify-center"
            >
              <X size={24} color="white" />
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center">
            <div className="bg-black bg-opacity-50 px-6 py-3 rounded-full">
              <p className="text-white text-center">Position the plant in the center</p>
            </div>
          </div>
          <div className="pb-8 flex justify-center">
            <button
              onClick={takePicture}
              className="w-20 h-20 bg-white rounded-full flex items-center justify-center border-4 border-white border-opacity-50 active:scale-95 transition-transform"
            >
              <div className="w-16 h-16 bg-primary-500 rounded-full"></div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (capturedImage && analyzing) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center relative">
        <img src={capturedImage} alt="Captured" className="w-full h-full object-cover opacity-40" />
        <div className="absolute inset-0 flex items-center justify-center bg-primary-50 bg-opacity-90">
          <div className="text-center">
            <Leaf size={48} className="text-primary-500 mx-auto mb-4 animate-pulse" />
            <h2 className="text-2xl font-bold text-primary-500 mb-2">Analyzing your plant...</h2>
            <p className="text-secondary-500">This may take a few moments</p>
          </div>
        </div>
      </div>
    );
  }

  if (analysisResult) {
    return (
      <div className="min-h-screen bg-primary-50">
        <div className="max-w-2xl mx-auto">
          <img src={capturedImage!} alt="Analyzed plant" className="w-full h-64 sm:h-80 object-cover" />

          <div className="p-4 space-y-6">
            <div className="card">
              <h2 className="text-2xl font-bold text-primary-600 mb-4">
                🌾 {analysisResult.title}
              </h2>

              <p><strong>Crop Identified:</strong> {analysisResult.crop}</p>
              <p><strong>Disease Detected:</strong> {analysisResult.disease}</p>
              <p><strong>Common Name:</strong> {analysisResult.commonName}</p>
              <p><strong>Scientific Name:</strong> {analysisResult.scientificName}</p>

              <details className="mt-3 bg-primary-100 p-3 rounded-lg">
                <summary className="cursor-pointer font-semibold text-primary-700">Symptoms</summary>
                <ul className="list-disc pl-6 mt-2">
                  {analysisResult.symptoms.map((s: string, i: number) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </details>

              <details className="mt-3 bg-primary-100 p-3 rounded-lg">
                <summary className="cursor-pointer font-semibold text-primary-700">Mode of Spread</summary>
                <p className="mt-2">{analysisResult.spread}</p>
              </details>

              <details className="mt-3 bg-primary-100 p-3 rounded-lg">
                <summary className="cursor-pointer font-semibold text-primary-700">Organic Solutions</summary>
                <ul className="mt-2 space-y-2">
                  {analysisResult.organicSolutions.map((sol: any, i: number) => (
                    <details key={i} className="bg-white rounded p-2">
                      <summary className="font-semibold text-primary-600 cursor-pointer">
                        {i + 1}. {sol.name}
                      </summary>
                      <p className="mt-2 text-sm whitespace-pre-line">{sol.content}</p>
                    </details>
                  ))}
                </ul>
              </details>

              <details className="mt-3 bg-primary-100 p-3 rounded-lg">
                <summary className="cursor-pointer font-semibold text-primary-700">Traditional Solutions</summary>
                {analysisResult.traditionalSolutions.map((t: any, i: number) => (
                  <details key={i} className="bg-white rounded p-2 mt-2">
                    <summary className="font-semibold text-primary-600 cursor-pointer">
                      {i + 1}. {t.name}
                    </summary>
                    <p className="mt-2 text-sm">{t.content}</p>
                  </details>
                ))}
              </details>

              <details className="mt-3 bg-primary-100 p-3 rounded-lg">
                <summary className="cursor-pointer font-semibold text-primary-700">Why did the Problem Arise?</summary>
                <p className="mt-2 whitespace-pre-line">{analysisResult.problemCause}</p>
              </details>

              <details className="mt-3 bg-primary-100 p-3 rounded-lg">
                <summary className="cursor-pointer font-semibold text-primary-700">Preventive Measures</summary>
                <ul className="list-disc pl-6 mt-2">
                  {analysisResult.preventiveMeasures.map((p: string, i: number) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </details>
            </div>

            <button onClick={retakePhoto} className="btn-primary w-full flex gap-2 justify-center">
              <Camera size={20} /> Take Another Photo
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---- Default Home ----
  return (
    <div className="min-h-screen bg-primary-50">
      <div className="bg-primary-600 text-white px-4 pt-12 pb-6">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">AI Photo Analysis</h1>
        <p className="text-primary-100 text-sm sm:text-base">
          Take a photo of your plant for instant organic advice
        </p>
      </div>

      <div className="max-w-2xl mx-auto p-4 space-y-8">
        <div className="flex justify-center py-8">
          <Leaf size={120} className="text-primary-500 opacity-80" />
        </div>

        <div className="card">
          <h2 className="text-xl font-bold text-primary-700 mb-4">How it works:</h2>
          <div className="space-y-4">
            {['Take a clear photo of the plant', 'AI analyzes health and issues', 'Get organic solutions instantly']
              .map((step, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center font-bold text-sm">
                  {idx + 1}
                </div>
                <p className="text-gray-700">{step}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <button onClick={startCamera} className="btn-primary w-full">
            <Camera size={24} /> Open Camera
          </button>

          <div className="text-center">
            <span className="text-secondary-500 text-sm">or</span>
          </div>

          <button onClick={() => fileInputRef.current?.click()} className="btn-secondary w-full">
            <Upload size={24} /> Upload Photo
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
