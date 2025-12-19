
import React, { useState, useEffect, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import { TreeMorphState, Wish } from './types';
import { COLORS, TREE_HEIGHT, TREE_RADIUS } from './constants';
import TreeParticles from './components/TreeParticles';
import Snow from './components/Snow';
import Wishes from './components/Wishes';
import StarTop from './components/StarTop';
import { blessWish } from './services/geminiService';
import { Sparkles, Send, Music, Pause, Wand2 } from 'lucide-react';

const App: React.FC = () => {
  const [treeState, setTreeState] = useState<TreeMorphState>(TreeMorphState.SCATTERED);
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [inputWish, setInputWish] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [blessing, setBlessing] = useState<string | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  
  const [audio] = useState(() => {
    const a = new Audio('audio.mp3');
    a.loop = true;
    return a;
  });

  useEffect(() => {
    return () => {
      audio.pause();
    };
  }, [audio]);

  const toggleAudio = () => {
    if (isAudioPlaying) {
      audio.pause();
    } else {
      audio.play().catch(console.error);
    }
    setIsAudioPlaying(!isAudioPlaying);
  };

  const handleToggleState = () => {
    setTreeState(prev => prev === TreeMorphState.SCATTERED ? TreeMorphState.TREE_SHAPE : TreeMorphState.SCATTERED);
  };

  const submitWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputWish.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setBlessing(null);

    const verticalDist = Math.random();
    const y = verticalDist * TREE_HEIGHT - TREE_HEIGHT / 2;
    const normalizedY = 1 - (y + TREE_HEIGHT / 2) / TREE_HEIGHT;
    const r = normalizedY * TREE_RADIUS;
    const theta = Math.random() * Math.PI * 2;
    
    const position: [number, number, number] = [
      r * Math.cos(theta),
      y,
      r * Math.sin(theta)
    ];

    const newWish: Wish = {
      id: Date.now().toString(),
      text: inputWish,
      position,
      timestamp: Date.now()
    };

    const bless = await blessWish(inputWish);
    setBlessing(bless);
    
    setWishes(prev => [...prev, newWish]);
    setInputWish('');
    setIsSubmitting(false);

    setTreeState(TreeMorphState.TREE_SHAPE);
    setTimeout(() => setBlessing(null), 10000);
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      <Canvas shadows dpr={[1, 2]} gl={{ antialias: false, stencil: false, alpha: false }}>
        <color attach="background" args={['#000000']} />
        <PerspectiveCamera makeDefault position={[0, 4, 30]} fov={40} />
        
        <ambientLight intensity={0.1} />
        <pointLight position={[0, 8, 0]} intensity={2.5} color={COLORS.white} />
        <pointLight position={[5, 5, 5]} intensity={1.5} color={COLORS.blue} />

        <Suspense fallback={null}>
          <Snow />
          <TreeParticles state={treeState} />
          <StarTop visible={treeState === TreeMorphState.TREE_SHAPE} />
          <Wishes wishes={wishes} />
          <Stars radius={60} depth={60} count={3000} factor={4} saturation={0} fade speed={0.5} />
        </Suspense>

        <OrbitControls 
          enableDamping 
          dampingFactor={0.04} 
          minDistance={15} 
          maxDistance={60} 
          autoRotate={treeState === TreeMorphState.TREE_SHAPE}
          autoRotateSpeed={0.5}
          maxPolarAngle={Math.PI / 1.5}
        />

        <EffectComposer multisampling={0}>
          <Bloom 
            luminanceThreshold={0.2} 
            mipmapBlur 
            intensity={3.5} 
            radius={0.6} 
          />
          <Noise opacity={0.06} />
          <Vignette eskil={false} offset={0.05} darkness={1.1} />
        </EffectComposer>
      </Canvas>

      {/* UI Overlays */}
      <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8 md:p-14">
        <div className="flex justify-between items-start pointer-events-auto">
          <div>
            <h1 className="text-2xl md:text-4xl font-light tracking-[0.15em] text-white uppercase opacity-90">
              PIPI <span className="font-black text-blue-300">Interactive Christmas Tree</span>
            </h1>
            <p className="text-blue-400/50 text-[10px] md:text-xs font-medium tracking-[0.5em] mt-3 uppercase">
              Shimmering Celestial Interaction
            </p>
          </div>
          <button 
            onClick={toggleAudio}
            className="p-4 rounded-full bg-white/5 backdrop-blur-2xl border border-white/10 hover:bg-white/15 transition-all text-white shadow-2xl active:scale-90"
          >
            {isAudioPlaying ? <Music className="w-5 h-5 text-blue-300" /> : <Pause className="w-5 h-5 opacity-30" />}
          </button>
        </div>

        <div className="flex-1 flex items-center justify-center">
          {blessing && (
            <div className="animate-fade-in-up bg-black/60 backdrop-blur-3xl border border-blue-500/20 p-10 rounded-[2.5rem] max-w-lg text-center pointer-events-auto shadow-[0_0_80px_rgba(59,130,246,0.1)]">
              {/* Fixed: Replaced the undefined '刻印' with the valid 'Sparkles' icon from lucide-react */}
              <Sparkles className="w-6 h-6 text-blue-200 mx-auto mb-5 opacity-60" />
              <p className="text-xl font-light text-white/95 leading-relaxed tracking-wide italic font-serif">
                {blessing}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-10 pointer-events-auto">
          {/* Magic Button: Blue gradient transparent style */}
          <button
            onClick={handleToggleState}
            className={`relative px-14 py-5 rounded-full border transition-all duration-1000 flex items-center gap-4 tracking-[0.4em] uppercase text-[12px] font-black shadow-[0_0_30px_rgba(59,130,246,0.2)] overflow-hidden group
              ${treeState === TreeMorphState.TREE_SHAPE 
                ? 'bg-blue-600/20 border-blue-400/60 text-blue-100' 
                : 'bg-gradient-to-r from-blue-500/10 via-blue-400/20 to-blue-500/10 border-white/30 text-white hover:border-blue-300/50 backdrop-blur-3xl'
              }`}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-300/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            <Wand2 className={`w-5 h-5 transition-transform duration-700 ${treeState === TreeMorphState.TREE_SHAPE ? 'rotate-180 text-blue-300' : 'text-blue-200'}`} />
            {treeState === TreeMorphState.TREE_SHAPE ? 'Stardust' : 'Magic'}
          </button>

          <form onSubmit={submitWish} className="flex w-full md:w-auto max-w-lg gap-4">
            <input
              type="text"
              value={inputWish}
              onChange={(e) => setInputWish(e.target.value)}
              placeholder="Send a wish to the cosmic tree..."
              className="flex-1 bg-white/5 backdrop-blur-3xl border border-white/10 rounded-full px-10 py-5 text-white placeholder-white/10 focus:outline-none focus:ring-1 focus:ring-blue-500/20 transition-all text-sm tracking-wide"
            />
            <button
              type="submit"
              disabled={isSubmitting || !inputWish.trim()}
              className="bg-gradient-to-br from-blue-600/80 to-blue-400/80 hover:from-blue-500 hover:to-blue-300 text-white p-5 rounded-full transition-all shadow-2xl shadow-blue-900/40 active:scale-95 disabled:grayscale backdrop-blur-md border border-white/10"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : (
                <Send className="w-5 h-5 text-blue-100" />
              )}
            </button>
          </form>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(25px) scale(0.95); filter: blur(20px); }
          to { opacity: 1; transform: translateY(0) scale(1); filter: blur(0px); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 1.8s cubic-bezier(0.19, 1, 0.22, 1) forwards;
        }
        body { background-color: #000; cursor: crosshair; }
      `}} />
    </div>
  );
};

export default App;
