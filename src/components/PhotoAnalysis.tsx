import React, { useState, useRef, useEffect } from 'react';
import { Camera, X, Leaf, Upload, Volume2, Pause, Play, Square } from 'lucide-react';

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

  // ---- TTS state/refs ----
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

  // ---- Simulated Analysis + Save to backend ----
  const analyzeImage = (image: string) => {
    setAnalyzing(true);
    setTimeout(async () => {
      const result = {
        plantType: 'Tomato Plant',
        health: 'Fair',
        issues: ['Early Blight detected on lower leaves', 'Slight nitrogen deficiency'],
        recommendations: [
          'Remove affected leaves immediately',
          'Apply neem oil solution',
          'Add organic compost for nitrogen',
        ],
      };
      setAnalysisResult(result);
      setAnalyzing(false);

      try {
        await fetch(`${API_BASE}/analyses`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image_url: image,
            plant_type: result.plantType,
            health: result.health,
            issues: result.issues,
            recommendations: result.recommendations,
          }),
        });
      } catch (err) {
        console.error('Failed to save analysis', err);
      }
    }, 1500);
  };

  const retakePhoto = () => {
    // stop any ongoing speech
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setTtsStatus('idle');
    }
    setCapturedImage(null);
    setAnalysisResult(null);
  };

  // ---- TTS helpers ----
  const buildReportText = (res: any) => {
    if (!res) return '';
    let t = `Analysis result. Plant: ${res.plantType}. Health: ${res.health}. `;
    if (res.issues?.length) t += `Issues detected: ${res.issues.join(', ')}. `;
    if (res.recommendations?.length) t += `Recommended actions: ${res.recommendations.join(', ')}.`;
    return t;
  };

  const getBestVoice = () => {
    const voices = window.speechSynthesis.getVoices();
    console.log('Available voices:', voices.length);
    
    // Priority order for best voices (Windows/Chrome/Edge)
    const voicePriority = [
      'Microsoft Susan Desktop',  // Windows 11 best voice
      'Microsoft Zira Desktop',   // Windows 10/11 good voice
      'Microsoft Susan',          // Windows fallback
      'Microsoft Zira',           // Windows fallback
      'Google US English',        // Chrome best
      'Samantha',                 // macOS good voice
      'Karen',                    // macOS alternative
      'Susan',                    // Generic Susan
      'Zira'                      // Generic Zira
    ];
    
    // Try to find voices in priority order
    for (const voiceName of voicePriority) {
      const voice = voices.find(v => v.name.includes(voiceName));
      if (voice && voice.lang.startsWith('en')) {
        console.log('Using high-quality voice:', voice.name);
        return voice;
      }
    }
    
    // Fallback to any English female voice
    const femaleVoices = voices.filter(voice => 
      voice.lang.startsWith('en') && 
      (voice.name.toLowerCase().includes('female') || 
       voice.name.toLowerCase().includes('susan') || 
       voice.name.toLowerCase().includes('samantha') ||
       voice.name.toLowerCase().includes('zira') ||
       voice.name.toLowerCase().includes('karen'))
    );
    
    if (femaleVoices.length > 0) {
      console.log('Using female voice:', femaleVoices[0].name);
      return femaleVoices[0];
    }
    
    // Final fallback to any English voice
    const englishVoices = voices.filter(voice => voice.lang.startsWith('en'));
    if (englishVoices.length > 0) {
      console.log('Using English voice:', englishVoices[0].name);
      return englishVoices[0];
    }
    
    // Use default voice
    console.log('Using default voice');
    return voices[0] || null;
  };

  const toggleTTS = () => {
    if (!analysisResult) {
      console.log('No analysis result available for TTS');
      return;
    }
    
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported in this browser. Please use Chrome, Firefox, or Edge.');
      return;
    }

    console.log('TTS Status:', ttsStatus);

    // If currently playing, pause it
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      console.log('Pausing TTS');
      window.speechSynthesis.pause();
      setTtsStatus('paused');
      return;
    }

    // If paused, resume it
    if (window.speechSynthesis.paused) {
      console.log('Resuming TTS');
      window.speechSynthesis.resume();
      setTtsStatus('playing');
      return;
    }

    // If idle or stopped, start new speech
    console.log('Starting new TTS');
    window.speechSynthesis.cancel();

    const textToSpeak = buildReportText(analysisResult);
    console.log('Text to speak:', textToSpeak);

    const utter = new SpeechSynthesisUtterance(textToSpeak);
    
    // Wait for voices to load if needed
    const voices = window.speechSynthesis.getVoices();
    if (voices.length === 0) {
      window.speechSynthesis.onvoiceschanged = () => {
        const voice = getBestVoice();
        if (voice) {
          utter.voice = voice;
        }
        configureUtterance(utter);
      };
    } else {
      const voice = getBestVoice();
      if (voice) {
        utter.voice = voice;
      }
      configureUtterance(utter);
    }
  };

  const configureUtterance = (utter: SpeechSynthesisUtterance) => {
    utter.lang = 'en-US';
    utter.rate = 0.8;      // Slower for better comprehension
    utter.pitch = 1.0;     // Normal pitch
    utter.volume = 1.0;    // Full volume

    utter.onstart = () => {
      console.log('TTS started');
      setTtsStatus('playing');
    };
    utter.onresume = () => {
      console.log('TTS resumed');
      setTtsStatus('playing');
    };
    utter.onpause = () => {
      console.log('TTS paused');
      setTtsStatus('paused');
    };
    utter.onend = () => {
      console.log('TTS ended');
      setTtsStatus('idle');
    };
    utter.onerror = (event) => {
      console.error('TTS error:', event.error);
      setTtsStatus('idle');
      alert(`Speech error: ${event.error}. Please try again or check your browser settings.`);
    };

    utterRef.current = utter;
    window.speechSynthesis.speak(utter);
  };

  // cleanup on unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // ---------------- UI ----------------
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
        <img src={capturedImage} alt="Captured plant" className="w-full h-full object-cover opacity-40" />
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
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-primary-500">Analysis Result</h2>

                {/* Single Toggle Button for Play/Pause */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={toggleTTS}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                      ttsStatus === 'playing' 
                        ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                        : 'bg-primary-100 text-primary-700 hover:bg-primary-200'
                    }`}
                    title={ttsStatus === 'playing' ? 'Pause Audio' : ttsStatus === 'paused' ? 'Resume Audio' : 'Play Audio'}
                  >
                    {ttsStatus === 'playing' ? (
                      <>
                        <Pause size={18} />
                        Pause
                      </>
                    ) : ttsStatus === 'paused' ? (
                      <>
                        <Play size={18} />
                        Resume
                      </>
                    ) : (
                      <>
                        <Volume2 size={18} />
                        Listen
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-4 mt-2">
                <div>
                  <p className="text-sm text-secondary-500 mb-1">Plant Identified:</p>
                  <p className="text-lg font-semibold">{analysisResult.plantType}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500 mb-1">Overall Health:</p>
                  <p
                    className={`text-lg font-semibold ${
                      analysisResult.health === 'Good'
                        ? 'text-green-600'
                        : analysisResult.health === 'Fair'
                        ? 'text-yellow-600'
                        : 'text-red-600'
                    }`}
                  >
                    {analysisResult.health}
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Issues Detected:</h3>
                  <ul className="space-y-2">
                    {analysisResult.issues.map((issue: string, i: number) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-red-500">•</span>
                        <span>{issue}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Organic Solutions:</h3>
                  <div className="space-y-2">
                    {analysisResult.recommendations.map((rec: string, i: number) => (
                      <div key={i} className="bg-primary-100 p-2 rounded flex gap-2">
                        <span className="bg-primary-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">
                          {i + 1}
                        </span>
                        <span>{rec}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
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
