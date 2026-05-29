import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';

export default function FocusSessionView({ onComplete, onFail }: { onComplete: () => void, onFail: () => void }) {
  const [sessionTimeLeft, setSessionTimeLeft] = useState(15 * 60);
  // Persistent stats
  const [morale, setMorale] = useState(() => parseInt(localStorage.getItem("playerMorale") || "100"));
  const [avatarHealth, setAvatarHealth] = useState(() => parseInt(localStorage.getItem("playerHealth") || "100"));
  
  const [focusState, setFocusState] = useState("idle");
  const [focusMessage, setFocusMessage] = useState("Campaign Idle");
  const [isDistorted, setIsDistorted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const triggerDistortion = () => {
    setIsDistorted(true);
    setFocusMessage("FOCUS BROKEN");
    setTimeout(() => setIsDistorted(false), 1200);
  };

  useEffect(() => {
    localStorage.setItem("playerMorale", morale.toString());
    localStorage.setItem("playerHealth", avatarHealth.toString());
  }, [morale, avatarHealth]);

  // Helpers
  const triggerLanternGlow = () => console.log("Lantern glow");
  const playMilitaryDrums = () => console.log("Drums playing");
  const startFogAnimation = () => console.log("Fog animation");
  const sharpenImage = () => console.log("Camera sharpened");

  let monitoringInterval = useRef<NodeJS.Timeout | null>(null);
  let timerInterval = useRef<NodeJS.Timeout | null>(null);

  const startFocusSession = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
      if (videoRef.current) videoRef.current.srcObject = stream;

      setFocusState("active");
      setFocusMessage("Campaign Active");

      triggerLanternGlow();
      playMilitaryDrums();
      startFogAnimation();

      startSessionTimer();
      startPresenceMonitoring();
    } catch (err) {
      console.error(err);
      setFocusState("failed");
      setFocusMessage("Camera access denied.");
    }
  };

  const startSessionTimer = () => {
    timerInterval.current = setInterval(() => {
      setSessionTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerInterval.current) clearInterval(timerInterval.current);
          completeFocusSession();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const startPresenceMonitoring = () => {
    monitoringInterval.current = setInterval(() => {
        analyzeFocus();
    }, 3000);
  };

  const analyzeFocus = () => {
    const distractionChance = Math.random();

    if (distractionChance > 0.75) {
        setAvatarHealth(h => Math.max(h - 1, 0));
        setMorale(m => Math.max(m - 2, 0));
        triggerDistortion();
    } else {
        setFocusMessage("Focus Stable");
        setMorale(m => Math.min(m + 1, 100));
        setAvatarHealth(h => Math.min(h + 1, 100));
    }
  };

  const completeFocusSession = () => {
    if (timerInterval.current) clearInterval(timerInterval.current);
    if (monitoringInterval.current) clearInterval(monitoringInterval.current);
    setFocusState("completed");
    setFocusMessage("Campaign Complete");
    setMorale(m => Math.min(m + 8, 100));
    setAvatarHealth(h => Math.min(h + 5, 100));
    
    alert("Campaign Successful! +20 XP & +15 C acquired.");
    onComplete();
  };

  useEffect(() => {
    return () => {
        if (timerInterval.current) clearInterval(timerInterval.current);
        if (monitoringInterval.current) clearInterval(monitoringInterval.current);
    };
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`relative w-full min-h-screen flex flex-col justify-between p-6 overflow-hidden ${focusState === "failed" || isDistorted ? "bg-red-950/90" : "bg-[#0c141f]"}`}
      style={{ fontFamily: 'serif', color: '#e7d7b1' }}
    >
      <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover opacity-30 filter sepia-[0.35] brightness-[0.4] pointer-events-none" autoPlay playsInline muted />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/90 pointer-events-none" />

      {/* Header and cancel */}
      <div className="relative z-10 w-full flex justify-between items-center border-b border-outline/20 pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-widest text-primary uppercase">Work & Study Campaign</h2>
          <p className="text-xs font-mono text-outline uppercase tracking-wider mt-1">Status: {focusState.toUpperCase()}</p>
        </div>
        <div className="flex gap-2">
          {focusState === "active" && (
            <button 
              onClick={() => {
                if (confirm("Instantly complete this session for demonstration and testing?")) {
                  completeFocusSession();
                }
              }}
              className="px-2.5 py-1 text-[10px] uppercase font-mono bg-emerald-700/80 hover:bg-emerald-600 transition text-white border border-emerald-500 rounded"
            >
              Skip (Demo)
            </button>
          )}
          <button 
            onClick={onFail}
            className="px-3 py-1 text-xs uppercase tracking-wider font-mono border border-outline hover:bg-surface-container-highest transition text-on-surface"
          >
            Leave
          </button>
        </div>
      </div>

      {/* Main Timer Display */}
      <div className="relative z-10 flex flex-col items-center justify-center py-12 text-center space-y-4">
        <div className="text-6xl md:text-8xl font-mono font-bold tracking-wider text-primary text-shadow-lg animate-pulse">
          {Math.floor(sessionTimeLeft / 60).toString().padStart(2, "0")}:
          {(sessionTimeLeft % 60).toString().padStart(2, "0")}
        </div>
        <p className="font-sans text-sm tracking-widest text-outline uppercase animate-pulse">Rearguard countdown active. Avoid distractions.</p>
      </div>

      {/* Focus Interactive Hub */}
      <div className="relative z-10 w-full max-w-md mx-auto bg-surface-container/80 border border-outline/30 p-6 rounded-lg text-center space-y-4 backdrop-blur-sm">
        <h3 className="font-mono text-xs text-primary/80 uppercase tracking-widest">Rearguard Status Log</h3>
        <p className="text-lg tracking-normal font-medium italic min-h-[40px] text-on-surface">{focusMessage}</p>
        
        {focusState === "idle" && (
          <motion.button 
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={startFocusSession} 
            className="w-full py-3 bg-primary text-on-primary font-bold uppercase tracking-widest rounded transition hover:brightness-115 shadow-lg"
          >
            BEGIN FOCUS SESSION
          </motion.button>
        )}
      </div>

      {/* Health / Morale Indicators */}
      <div className="relative z-10 w-full max-w-md mx-auto space-y-3 pb-4">
        <div>
          <div className="flex justify-between text-xs font-mono tracking-widest uppercase mb-1">
            <span>Health Watch</span>
            <span>{Math.round(avatarHealth)}%</span>
          </div>
          <div className="h-4 bg-outline/10 border border-outline/30 rounded overflow-hidden">
            <motion.div 
              style={{ width: `${avatarHealth}%` }} 
              className="h-full bg-gradient-to-r from-red-800 to-red-500 transition-all duration-300"
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs font-mono tracking-widest uppercase mb-1">
            <span>Morale Guard</span>
            <span>{Math.round(morale)}%</span>
          </div>
          <div className="h-4 bg-outline/10 border border-outline/30 rounded overflow-hidden">
            <motion.div 
              style={{ width: `${morale}%` }} 
              className="h-full bg-gradient-to-r from-amber-700 to-amber-500 transition-all duration-300"
            />
          </div>
        </div>
        
        <div className="text-center pt-2 text-[10px] font-mono tracking-widest opacity-60 uppercase text-outline">
          Reward for Holdout: +20 XP • +15 Coins
        </div>
      </div>
    </motion.div>
  );
}
