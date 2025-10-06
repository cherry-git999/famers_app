import React, { useState, useRef, useEffect } from "react";
import { Upload, Mic, Pause, Play } from "lucide-react";

export default function CropDiagnosis() {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Fake AI result for demo
  const mockResult =
    "This plant shows signs of early blight. We recommend removing affected leaves and applying organic neem-based spray twice a week.";

  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setCapturedImage(imageUrl);
      setTimeout(() => {
        setAnalysisResult(mockResult);
      }, 1000);
    }
  };

  const startSpeaking = () => {
    if (!analysisResult) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(analysisResult);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.onend = () => {
      setSpeaking(false);
      setPaused(false);
    };

    speechRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
    setPaused(false);
  };

  const pauseSpeaking = () => {
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setPaused(true);
      setSpeaking(false);
    }
  };

  const resumeSpeaking = () => {
    if (paused) {
      window.speechSynthesis.resume();
      setPaused(false);
      setSpeaking(true);
    }
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
  };

  useEffect(() => {
    return () => window.speechSynthesis.cancel();
  }, []);

  return (
    <div className="min-h-screen bg-primary-50 flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-6 border border-gray-200">
        <h1 className="text-2xl font-bold text-primary-600 text-center mb-4">
          🌱 Smart Crop Diagnosis
        </h1>

        {!capturedImage ? (
          <div className="text-center">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-primary-400 p-6 rounded-xl cursor-pointer hover:bg-primary-50 transition"
            >
              <Upload className="mx-auto text-primary-500 mb-3" size={40} />
              <p className="text-primary-600 font-medium">
                Upload or Capture Crop Image
              </p>
            </div>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              ref={fileInputRef}
              className="hidden"
              onChange={handleUpload}
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative w-full">
              <img
                src={capturedImage}
                alt="Captured Crop"
                className="w-full h-64 object-contain rounded-xl border border-gray-300 bg-white"
              />
            </div>

            <div className="bg-primary-100 p-4 rounded-xl shadow-inner">
              {analysisResult ? (
                <>
                  <h2 className="font-semibold text-primary-700 mb-2">
                    Diagnosis Result:
                  </h2>
                  <p className="text-gray-700 text-sm leading-relaxed">
                    {analysisResult}
                  </p>

                  <div className="flex justify-center items-center gap-3 mt-4">
                    {!speaking && !paused && (
                      <button
                        onClick={startSpeaking}
                        className="flex items-center gap-2 bg-primary-500 text-white px-4 py-2 rounded-full shadow hover:bg-primary-600 transition"
                      >
                        <Mic size={18} /> Speak
                      </button>
                    )}
                    {speaking && (
                      <button
                        onClick={pauseSpeaking}
                        className="flex items-center gap-2 bg-yellow-500 text-white px-4 py-2 rounded-full shadow hover:bg-yellow-600 transition"
                      >
                        <Pause size={18} /> Pause
                      </button>
                    )}
                    {paused && (
                      <button
                        onClick={resumeSpeaking}
                        className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-full shadow hover:bg-green-600 transition"
                      >
                        <Play size={18} /> Resume
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-gray-500 text-center animate-pulse">
                  Analyzing crop image...
                </p>
              )}
            </div>

            <button
              onClick={() => {
                stopSpeaking();
                setCapturedImage(null);
                setAnalysisResult(null);
              }}
              className="w-full mt-3 py-2 bg-primary-500 text-white rounded-xl font-semibold hover:bg-primary-600 transition"
            >
              Analyze Another Crop
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
