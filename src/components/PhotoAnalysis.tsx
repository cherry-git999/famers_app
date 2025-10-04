import React, { useState, useRef, useEffect } from 'react';
import { Camera, X, Leaf, Upload } from 'lucide-react';

export default function PhotoAnalysis() {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Start camera
  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false
      });
      setStream(mediaStream);
      setShowCamera(true);
    } catch (error) {
      console.error('Camera access failed, falling back to file upload', error);
      fileInputRef.current?.click();
    }
  };

  // Attach stream to video
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(console.error);
    }
  }, [stream]);

  // Stop camera
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setShowCamera(false);
  };

  // Capture photo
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

  // File upload fallback
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const imageDataUrl = e.target?.result as string;
      setCapturedImage(imageDataUrl);
      analyzeImage(imageDataUrl);
    };
    reader.readAsDataURL(file);
  };

  // Simulated AI analysis
  const analyzeImage = (imageUri: string) => {
    setAnalyzing(true);
    setTimeout(() => {
      setAnalysisResult({
        plantType: 'Tomato Plant',
        health: 'Fair',
        issues: [
          'Early Blight detected on lower leaves',
          'Slight nutrient deficiency (Nitrogen)',
        ],
        recommendations: [
          'Remove affected leaves immediately',
          'Apply neem oil solution',
          'Add organic compost for nitrogen',
        ],
      });
      setAnalyzing(false);
    }, 2000);
  };

  // Retake
  const retakePhoto = () => {
    setCapturedImage(null);
    setAnalysisResult(null);
  };

  // ---------------- Camera view ----------------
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

  // ---------------- Analyzing ----------------
  if (capturedImage && analyzing) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center relative">
        <img
          src={capturedImage}
          alt="Captured plant"
          className="w-full h-full object-cover opacity-40"
        />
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

  // ---------------- Analysis Result ----------------
  if (analysisResult) {
    return (
      <div className="min-h-screen bg-primary-50">
        <div className="max-w-2xl mx-auto">
          <img
            src={capturedImage!}
            alt="Analyzed plant"
            className="w-full h-64 sm:h-80 object-cover"
          />

          <div className="p-4 space-y-6">
            <div className="card">
              <h2 className="text-2xl font-bold text-primary-500 mb-6">Analysis Result</h2>

              <div className="space-y-4">
                <div>
                  <p className="text-sm text-secondary-500 mb-1">Plant Identified:</p>
                  <p className="text-lg font-semibold">{analysisResult.plantType}</p>
                </div>

                <div>
                  <p className="text-sm text-secondary-500 mb-1">Overall Health:</p>
                  <p className={`text-lg font-semibold ${
                    analysisResult.health === 'Good' ? 'text-green-600' :
                    analysisResult.health === 'Fair' ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {analysisResult.health}
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-3">Issues Detected:</h3>
                  <ul className="space-y-2">
                    {analysisResult.issues.map((issue: string, index: number) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span className="text-gray-700">{issue}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-3">Organic Solutions:</h3>
                  <div className="space-y-3">
                    {analysisResult.recommendations.map((rec: string, index: number) => (
                      <div key={index} className="flex items-start gap-3 bg-primary-100 p-3 rounded-lg">
                        <span className="bg-primary-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                          {index + 1}
                        </span>
                        <span className="text-primary-700">{rec}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <button onClick={retakePhoto} className="btn-primary w-full">
              <Camera size={20} />
              Take Another Photo
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------------- Default Home ----------------
  return (
    <div className="min-h-screen bg-primary-50">
      <div className="bg-primary-500 text-white px-4 pt-12 pb-6">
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
          <h2 className="text-xl font-bold text-primary-500 mb-4">How it works:</h2>
          <div className="space-y-4">
            {[
              'Take a clear photo of the plant',
              'AI analyzes health and issues',
              'Get organic solutions instantly'
            ].map((step, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary-100 text-primary-500 rounded-full flex items-center justify-center font-bold text-sm">
                  {index + 1}
                </div>
                <p className="text-gray-700">{step}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <button onClick={startCamera} className="btn-primary w-full">
            <Camera size={24} />
            Open Camera
          </button>

          <div className="text-center">
            <span className="text-secondary-500 text-sm">or</span>
          </div>

          <button onClick={() => fileInputRef.current?.click()} className="btn-secondary w-full">
            <Upload size={24} />
            Upload Photo
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>

        <div className="flex justify-center">
          <div className="bg-primary-100 text-primary-500 px-4 py-2 rounded-full text-sm font-semibold">
            Works Offline
          </div>
        </div>
      </div>
    </div>
  );
}
