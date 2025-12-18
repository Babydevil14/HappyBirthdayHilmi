import React, { useState, useEffect, useRef } from 'react';
import { 
  Heart, 
  Camera, 
  Video, 
  Calendar, 
  Music, 
  Gift, 
  Stars, 
  ChevronDown, 
  Plus, 
  Trash2,
  Clock,
  Mic,
  MicOff,
  Volume2
} from 'lucide-react';

const App = () => {
  const [photos, setPhotos] = useState([]);
  const [videoUrl, setVideoUrl] = useState(null);
  const [isCakeBlown, setIsCakeBlown] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [micVolume, setMicVolume] = useState(0);
  const [name, setName] = useState("Hilmi");
  
  // Audio Refs
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const dataArrayRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Floating Hearts Animation Background
  const [hearts, setHearts] = useState([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setHearts((prev) => [
        ...prev.slice(-15),
        {
          id: Date.now(),
          left: Math.random() * 100,
          size: Math.random() * (30 - 10) + 10,
          duration: Math.random() * (10 - 5) + 5
        }
      ]);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  // Updated Microphone Logic with AudioContext Resume
  const startMicDetection = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Initialize or Resume AudioContext (Required for Chrome/Safari)
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      const source = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      
      source.connect(analyserRef.current);
      
      const bufferLength = analyserRef.current.frequencyBinCount;
      dataArrayRef.current = new Uint8Array(bufferLength);
      
      setIsListening(true);
      detectBlow();
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Please allow microphone access to blow out the candles!");
      setIsListening(false);
    }
  };

  const detectBlow = () => {
    if (!analyserRef.current) return;
    
    analyserRef.current.getByteFrequencyData(dataArrayRef.current);
    
    // Calculate average volume
    let values = 0;
    for (let i = 0; i < dataArrayRef.current.length; i++) {
      values += dataArrayRef.current[i];
    }
    const average = values / dataArrayRef.current.length;
    setMicVolume(average);

    // Threshold for "blowing" (65 is good, lower is more sensitive)
    if (average > 40) { 
      setIsCakeBlown(true);
      stopListening();
      return;
    }

    animationFrameRef.current = requestAnimationFrame(detectBlow);
  };

  const stopListening = () => {
    setIsListening(false);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (audioContextRef.current) audioContextRef.current.close();
    audioContextRef.current = null;
  };

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    const newPhotos = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      url: URL.createObjectURL(file),
      caption: "Special Moment"
    }));
    setPhotos([...photos, ...newPhotos]);
  };

  const handleVideoUpload = (e) => {
    const file = e.target.files[0];
    if (file) setVideoUrl(URL.createObjectURL(file));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-rose-500 selection:text-white overflow-x-hidden">
      {/* Dynamic Animations Style */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes float {
          0% { transform: translateY(0) rotate(0deg); opacity: 0; }
          20% { opacity: 0.6; }
          100% { transform: translateY(-110vh) rotate(360deg); opacity: 0; }
        }
        .animate-float { animation-name: float; animation-timing-function: linear; }
        .glass { background: rgba(255, 255, 255, 0.03); backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.1); }
        .gradient-text { background: linear-gradient(to right, #fb7185, #f472b6, #e879f9); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .candle-flame { 
          width: 12px; height: 20px; background: #ff9d00; border-radius: 50% 50% 20% 20%; 
          filter: blur(1px); animation: flicker 0.1s infinite alternate; box-shadow: 0 0 10px #ff9d00;
        }
        @keyframes flicker {
          0% { transform: translateX(-1px) scale(1); }
          100% { transform: translateX(1px) scale(1.1); }
        }
      `}} />

      {/* Floating Hearts */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {hearts.map((heart) => (
          <div key={heart.id} className="absolute bottom-[-50px] text-rose-500/20 animate-float"
            style={{ left: `${heart.left}%`, fontSize: `${heart.size}px`, animationDuration: `${heart.duration}s` }}>
            <Heart fill="currentColor" />
          </div>
        ))}
      </div>

      {/* Hero Section */}
      <section className="relative h-screen flex flex-col items-center justify-center text-center px-4 z-10">
        <Heart className="w-16 h-16 text-rose-500 fill-rose-500 mb-6 animate-pulse" />
        <h1 className="text-5xl md:text-8xl font-black mb-4 tracking-tighter">
          HAPPY BIRTHDAY, <br />
          <span className="gradient-text">{name.toUpperCase()}!</span>
        </h1>
        <p className="text-xl md:text-2xl text-slate-400 max-w-2xl mx-auto font-light">
          Today is about you, your memories, and a special wish.
        </p>
        <button onClick={() => document.getElementById('cake').scrollIntoView({ behavior: 'smooth' })}
          className="mt-12 px-8 py-3 bg-rose-600 hover:bg-rose-700 rounded-full font-bold transition-all transform hover:scale-105">
          Start the Celebration
        </button>
      </section>

      {/* Stats Section */}
      <section className="py-20 container mx-auto px-4 z-10 relative grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="glass p-8 rounded-3xl text-center">
          <Clock className="w-10 h-10 text-rose-400 mx-auto mb-4" />
          <h3 className="text-3xl font-bold mb-2">2004-2025</h3>
          <p className="text-slate-400">21 TAHUNNN</p>
        </div>
        <div className="glass p-8 rounded-3xl text-center border-rose-500/30">
          <Stars className="w-10 h-10 text-amber-400 mx-auto mb-4" />
          <h3 className="text-3xl font-bold mb-2">Brightest</h3>
          <p className="text-slate-400">You are the brightest star in my universes</p>
        </div>
        <div className="glass p-8 rounded-3xl text-center">
          <Calendar className="w-10 h-10 text-sky-400 mx-auto mb-4" />
          <h3 className="text-3xl font-bold mb-2">21TH</h3>
          <p className="text-slate-400">Every good wishes for you</p>
        </div>
      </section>

      {/* Gallery */}
      <section className="py-20 container mx-auto px-4 z-10 relative">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <h2 className="text-4xl font-bold mb-2">Memory Gallery</h2>
            <p className="text-slate-400">Upload our favorite photos here</p>
          </div>
          <label className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl cursor-pointer transition-colors border border-white/10">
            <Camera className="w-5 h-5" />
            <span>Add Photos</span>
            <input type="file" multiple accept="image/*" className="hidden" onChange={handlePhotoUpload} />
          </label>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {photos.map((photo) => (
            <div key={photo.id} className="relative aspect-square rounded-2xl overflow-hidden glass group">
              <img src={photo.url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="Memory" />
              <button onClick={() => setPhotos(photos.filter(p => p.id !== photo.id))} 
                className="absolute top-2 right-2 p-1 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                <Trash2 className="w-4 h-4 text-rose-400" />
              </button>
            </div>
          ))}
          {photos.length === 0 && <div className="col-span-full h-40 flex items-center justify-center border-2 border-dashed border-white/10 rounded-2xl text-slate-500 italic">No photos added yet...</div>}
        </div>
      </section>

      {/* INTERACTIVE BLOW CAKE SECTION */}
      <section id="cake" className="py-24 glass mx-4 md:mx-auto max-w-3xl rounded-[3rem] text-center z-10 relative mb-20 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-slate-800">
            <div className="h-full bg-rose-500 transition-all duration-100" style={{ width: `${isListening ? micVolume * 2 : 0}%` }}></div>
        </div>
        
        <h2 className="text-4xl font-bold mb-4">The Birthday Wish</h2>
        <p className="text-slate-400 mb-12">Click to light the candles, then blow into the mic!</p>

        <div className="relative inline-block mt-8">
          <div className="flex justify-center gap-6 mb-[-10px]">
            {[1, 2, 3].map((i) => (
              <div key={i} className="relative flex flex-col items-center">
                {!isCakeBlown && isListening && (
                  <div 
                    className="candle-flame mb-1" 
                    style={{ transform: `scale(${1 + micVolume / 100})` }}
                  />
                )}
                <div className="w-4 h-16 bg-gradient-to-b from-rose-400 to-rose-300 rounded-full" />
              </div>
            ))}
          </div>
          <div className="w-56 h-24 bg-white rounded-t-[2rem] shadow-xl relative z-10">
              <div className="absolute top-4 left-0 w-full flex justify-around px-4">
                <Heart className="w-4 h-4 text-rose-200 fill-rose-200" />
                <Heart className="w-4 h-4 text-rose-200 fill-rose-200" />
                <Heart className="w-4 h-4 text-rose-200 fill-rose-200" />
              </div>
          </div>
          <div className="w-64 h-8 bg-rose-100 rounded-b-xl mx-auto" />
        </div>

        <div className="mt-12 flex flex-col items-center gap-4">
          {!isListening && !isCakeBlown ? (
            <button onClick={startMicDetection} className="px-10 py-4 bg-rose-500 hover:bg-rose-600 rounded-full font-bold flex items-center gap-3 animate-bounce">
              <Mic className="w-5 h-5" /> Light the Candles
            </button>
          ) : isListening && !isCakeBlown ? (
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-3 text-rose-400 font-bold animate-pulse text-xl">
                <Volume2 className="w-6 h-6" /> BLOW NOW!
              </div>
              <p className="text-xs text-slate-500 uppercase tracking-widest">Listening for your breath...</p>
            </div>
          ) : (
            <div className="animate-in fade-in zoom-in duration-700">
              <h3 className="text-3xl font-bold gradient-text">WISH GRANTED! ❤️</h3>
              <p className="text-slate-400 mt-2">Check out the special surprise below...</p>
            </div>
          )}
        </div>
      </section>

      {/* Video Section */}
      <section className="py-20 container mx-auto px-4 z-10 relative max-w-4xl">
        <div className="text-center mb-10">
          <Video className="w-12 h-12 text-sky-400 mx-auto mb-4" />
          <h2 className="text-4xl font-bold">Your Birthday Video</h2>
        </div>

        {!videoUrl ? (
          <div className="aspect-video glass rounded-3xl flex flex-col items-center justify-center p-8 border-dashed border-2 border-white/10">
            <label className="px-8 py-4 bg-sky-600 hover:bg-sky-700 rounded-full cursor-pointer transition-all font-bold">
              Upload Surprise Video
              <input type="file" accept="video/*" className="hidden" onChange={handleVideoUpload} />
            </label>
          </div>
        ) : (
          <div className="aspect-video rounded-3xl overflow-hidden bg-black shadow-2xl relative group">
            <video src={videoUrl} controls className="w-full h-full" />
            <button onClick={() => setVideoUrl(null)} className="absolute top-4 right-4 p-2 bg-rose-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        )}
      </section>

      <footer className="py-20 text-center opacity-50 text-sm">
        <Heart className="w-6 h-6 text-rose-500 mx-auto mb-4" />
        <p>I love you to the moon and back.</p>
        <p className="mt-2">2025 • Forever Yours</p>
      </footer>
    </div>
  );
};

export default App;