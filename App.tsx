/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Home as HomeIcon, 
  IndianRupee, 
  Compass, 
  Wallet, 
  User, 
  History, 
  Calculator, 
  Music, 
  ShieldCheck, 
  Utensils, 
  Search,
  Camera,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  MapPin,
  ArrowRight,
  MessageSquare,
  Mic,
  MicOff,
  Send,
  X,
  Clock,
  Navigation,
  Map as MapIcon,
  Zap,
  Car,
  Train,
  Bus,
  Star,
  Flame,
  Crown,
  BookOpen,
  Volume2,
  Download,
  Shield,
  Award,
  FileText,
  Lock,
  QrCode,
  Leaf,
  Languages,
  RotateCcw,
  Eye,
  EyeOff,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps';

import { TrafficMap } from './components/TrafficMap';
import MiniMap from './components/MiniMap';
import { useOffline } from './hooks/useOffline';

// --- Types ---
type Page = 'home' | 'price' | 'discover' | 'budget' | 'profile' | 'plan-ai' | 'location' | 'heritage' | 'food' | 'festival' | 'hotel' | 'ar-lens' | 'translator';

interface GroundingLink {
  uri: string;
  title: string;
  snippets?: string[];
}

interface FeedItem {
  id: string;
  type: 'history' | 'event' | 'food' | 'mandhir';
  title: string;
  subtitle: string;
  description: string;
  image: string;
  meta?: string;
  price?: string;
  reviews?: number;
  isLive?: boolean;
  history?: string;
  founder?: string;
  established?: string;
}

interface Package {
  id: string;
  name: string;
  pricePerPerson: number;
  hotel: string;
  food: string;
  description: string;
  color: string;
  icon: React.ReactNode;
}

// --- Mock Data ---
const PACKAGES: Package[] = [
  {
    id: 'basic',
    name: 'Basic',
    pricePerPerson: 1500,
    hotel: 'Budget Stay (Hostel/Guesthouse)',
    food: 'Local Street Food & Thalis',
    description: 'Perfect for solo backpackers and budget travelers.',
    color: 'bg-slate-100 text-slate-600',
    icon: <Zap className="w-5 h-5" />
  },
  {
    id: 'medium',
    name: 'Medium',
    pricePerPerson: 3500,
    hotel: '3-Star Comfortable Hotel',
    food: 'Popular Local Restaurants',
    description: 'A balanced experience with comfort and local flavor.',
    color: 'bg-sky-100 text-sky-600',
    icon: <Car className="w-5 h-5" />
  },
  {
    id: 'premium',
    name: 'Premium',
    pricePerPerson: 7500,
    hotel: '4-Star Luxury Boutique',
    food: 'Fine Dining & Specialty Cafes',
    description: 'High-end comfort with premium services.',
    color: 'bg-amber-100 text-amber-600',
    icon: <Crown className="w-5 h-5" />
  },
  {
    id: 'deluxe',
    name: 'Deluxe',
    pricePerPerson: 15000,
    hotel: 'Heritage Palace / 5-Star Resort',
    food: 'Royal Cuisines & Private Dining',
    description: 'The ultimate royal experience of Jaipur.',
    color: 'bg-rose-100 text-rose-600',
    icon: <Award className="w-5 h-5" />
  }
];

const FAMOUS_MANDHIRS: FeedItem[] = [
  {
    id: 'mandhir-1',
    type: 'mandhir',
    title: 'Dharmik Itihas (Spiritual History)',
    subtitle: 'Prem Mandir',
    description: 'A massive temple dedicated to divine love, built entirely of white Italian marble.',
    history: 'Dedicated to divine love, it is maintained by Jagadguru Kripalu Parishat. It is a masterpiece of modern architecture.',
    founder: 'Jagadguru Shri Kripalu Ji Maharaj',
    established: '2012',
    image: '/input_file_3.png',
    meta: 'Divine Love'
  },
  {
    id: 'mandhir-2',
    type: 'mandhir',
    title: 'Dharmik Itihas (Spiritual History)',
    subtitle: 'Banke Bihari Temple',
    description: 'One of the most sacred and famous Krishna temples in the world, located in Vrindavan.',
    history: 'The idol was discovered by Swami Haridas in Nidhivan. The current structure was built in 1864.',
    founder: 'Swami Haridas',
    established: '1864',
    image: '/input_file_9.png',
    meta: 'Most Sacred'
  },
  {
    id: 'mandhir-3',
    type: 'mandhir',
    title: 'Dharmik Itihas (Spiritual History)',
    subtitle: 'Radharaman Temple',
    description: 'One of the seven ancient temples of Vrindavan, known for its self-manifested deity.',
    history: 'The deity self-manifested from a Shaligram Shila in 1542. It is one of the most revered ancient temples.',
    founder: 'Gopal Bhatta Goswami',
    established: '1542',
    image: '/input_file_6.png',
    meta: 'Ancient Heritage'
  },
  {
    id: 'mandhir-4',
    type: 'mandhir',
    title: 'Dharmik Itihas (Spiritual History)',
    subtitle: 'Radha Rani Temple (Barsana)',
    description: 'The birthplace of Shri Radha Rani, located on the Bhanugarh hill in Barsana.',
    history: 'The current structure was built by Raja Bir Singh Deo in 1675. It is famous for the Lathmar Holi celebration.',
    founder: 'Raja Bir Singh Deo',
    established: '1675',
    image: '/input_file_2.png',
    meta: 'Birthplace of Radha'
  }
];

const DISCOVER_FEED: FeedItem[] = [
  {
    id: '1',
    type: 'history',
    title: 'Itihas (History)',
    subtitle: 'Amber Fort, Jaipur',
    description: 'Amber Fort is a variant historical popular summary to the generic versions nine at or atort and modern the inchitenites in thismuin fort...',
    image: 'https://picsum.photos/seed/amberfort/800/400',
  },
  {
    id: '2',
    type: 'event',
    title: 'Utsav (Live Event)',
    subtitle: 'Jaipur Literature Festival (Starts Today!)',
    description: 'The world\'s largest free literary festival returns to the Pink City.',
    meta: 'Date: February 7, 2021',
    price: 'Price - 200 Range',
    image: 'https://picsum.photos/seed/jlf/800/400',
  },
  {
    id: '3',
    type: 'food',
    title: 'Swaad (Local Food)',
    subtitle: 'Rawat Mishtan Bhandar',
    description: 'Famous Pyaaz Kachori - A must-try local delicacy.',
    price: '₹40 (VERIFIED PRICE)',
    reviews: 32,
    image: 'https://picsum.photos/seed/kachori/800/400',
  }
];

// --- Components ---

// --- Mock User ---
interface MockUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
}

const AuthScreen = ({ onLogin }: { onLogin: (user: MockUser) => void }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('srivastavshivang484@gmail.com');
  const [password, setPassword] = useState('password123');
  const [displayName, setDisplayName] = useState('Shivang');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validatePassword = (pass: string) => {
    return pass.length >= 8;
  };

  const handleAuth = async () => {
    setError('');
    setLoading(true);

    // Mock Auth
    setTimeout(() => {
      onLogin({
        uid: 'mock-uid-123',
        email: email,
        displayName: displayName || 'Guest User',
        photoURL: null
      });
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-[#050B18] text-white flex flex-col items-center justify-center p-6 font-sans">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-8"
      >
        <div className="text-center space-y-2">
          <h1 className="text-5xl font-bold tracking-tighter text-sky-400">LOCAL LENS</h1>
          <p className="text-sky-200/60 italic">Turn any tourist into a local insider in 60 seconds.</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-xl space-y-6">
          <div className="flex bg-white/5 rounded-full p-1">
            <button 
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 rounded-full text-sm font-medium transition-all ${isLogin ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/20' : 'text-white/40'}`}
            >
              Login
            </button>
            <button 
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 rounded-full text-sm font-medium transition-all ${!isLogin ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/20' : 'text-white/40'}`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="space-y-4">
            {!isLogin && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-sky-400 uppercase tracking-wider">Full Name</label>
                <input 
                  type="text" 
                  placeholder="John Doe"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-sky-500 transition-colors"
                />
              </div>
            )}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-sky-400 uppercase tracking-wider">Email Address</label>
              <input 
                type="email" 
                placeholder="srivastavshivang484@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-sky-500 transition-colors"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-sky-400 uppercase tracking-wider">Password</label>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-sky-500 transition-colors"
                />
                <button 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {!isLogin && (
                <div className="flex flex-wrap gap-2 mt-2">
                  <div className={`text-[10px] px-2 py-0.5 rounded-full border ${password.length >= 8 ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' : 'bg-white/5 border-white/10 text-white/40'}`}>8+ Chars</div>
                  <div className={`text-[10px] px-2 py-0.5 rounded-full border ${/[a-zA-Z]/.test(password) ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' : 'bg-white/5 border-white/10 text-white/40'}`}>Letters</div>
                  <div className={`text-[10px] px-2 py-0.5 rounded-full border ${/[0-9]/.test(password) ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' : 'bg-white/5 border-white/10 text-white/40'}`}>Numbers</div>
                  <div className={`text-[10px] px-2 py-0.5 rounded-full border ${/[!@#$%^&*(),.?":{}|<>]/.test(password) ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' : 'bg-white/5 border-white/10 text-white/40'}`}>Special</div>
                </div>
              )}
            </div>
          </div>

          <button 
            onClick={handleAuth}
            disabled={loading}
            className="w-full bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-white font-bold py-4 rounded-xl shadow-lg shadow-sky-500/25 transition-all flex items-center justify-center gap-2 group"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                {isLogin ? 'Enter Local Lens' : 'Create Account'}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </div>

      </motion.div>
    </div>
  );
};

const HomeMapPreview = ({ onExplore }: { onExplore: () => void }) => {
  return (
    <div className="bg-white rounded-[32px] p-4 shadow-sm border border-slate-100 space-y-4">
      <div className="flex justify-between items-center px-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-sky-100 rounded-full flex items-center justify-center">
            <MapPin className="w-4 h-4 text-sky-600" />
          </div>
          <div>
            <h3 className="text-sm font-black tracking-tight uppercase">Live Explorer</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Real-time Map</p>
          </div>
        </div>
        <button 
          onClick={onExplore}
          className="text-[10px] font-black text-sky-600 uppercase tracking-widest hover:underline"
        >
          Open Full Map
        </button>
      </div>
      <div className="h-40 rounded-2xl overflow-hidden border border-slate-100 relative">
        <MiniMap center={{ lat: 26.9124, lng: 75.7873 }} />
        <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center pointer-events-none">
          <div className="bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-[8px] font-bold shadow-sm border border-slate-100">
            JAIPUR, RAJASTHAN
          </div>
        </div>
      </div>
    </div>
  );
};

const ScamRadar = () => {
  const [score, setScore] = useState(0);
  const targetScore = 92;

  useEffect(() => {
    const timer = setTimeout(() => {
      setScore(targetScore);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="bg-white rounded-[32px] p-6 shadow-xl relative overflow-hidden border border-slate-100">
      <div className="flex justify-between items-start mb-6">
        <div className="space-y-1">
          <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Trust Score Gauge</h2>
          <div className="flex items-center gap-1.5 text-slate-800">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-black uppercase tracking-tight">Jaipur, Rajasthan</span>
          </div>
        </div>
        <div className="bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
          <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Verified Safe</span>
        </div>
      </div>

      <div className="relative flex flex-col items-center justify-center py-4">
        {/* Animated Gauge */}
        <div className="relative w-56 h-28 overflow-hidden">
          <div className="absolute top-0 left-0 w-56 h-56 rounded-full border-[20px] border-slate-50"></div>
          <motion.div 
            initial={{ rotate: -90 }}
            animate={{ rotate: -90 + (score * 1.8) }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="absolute top-0 left-0 w-56 h-56 rounded-full border-[20px] border-transparent border-t-emerald-500 border-r-emerald-500 origin-center"
            style={{ clipPath: 'polygon(50% 50%, 100% 0, 100% 50%)' }}
          ></motion.div>
          
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex flex-col items-center">
            <div className="text-4xl font-black text-slate-800 tracking-tighter">{score}</div>
            <div className="text-[8px] font-black text-slate-400 uppercase tracking-[0.3em] -mt-1">Trust Score</div>
          </div>
        </div>
        
        <div className="flex justify-between w-full px-4 mt-2">
          <div className="flex flex-col items-center">
            <div className="w-1.5 h-1.5 bg-rose-500 rounded-full mb-1"></div>
            <span className="text-[8px] font-black text-rose-500 uppercase">High Risk</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-1.5 h-1.5 bg-amber-500 rounded-full mb-1"></div>
            <span className="text-[8px] font-black text-amber-500 uppercase">Caution</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full mb-1"></div>
            <span className="text-[8px] font-black text-emerald-500 uppercase">Safe</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const CityRecapCard = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ x: 300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -300, opacity: 0 }}
          transition={{ type: "spring", damping: 20, stiffness: 100 }}
          className="bg-white rounded-[32px] border-2 border-sky-500 overflow-hidden shadow-2xl shadow-sky-500/10"
        >
          <div className="bg-sky-600 p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
              <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">60-Second City Recap</span>
            </div>
            <button onClick={() => setIsVisible(false)} className="text-white/60 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-rose-50 p-3 rounded-2xl border border-rose-100 space-y-1">
                <div className="flex items-center gap-1 text-rose-600">
                  <AlertTriangle className="w-3 h-3" />
                  <span className="text-[8px] font-black uppercase tracking-widest">Scam Alert</span>
                </div>
                <p className="text-[10px] font-bold text-slate-700 leading-tight">Autos at Amer Gate charging ₹220. Fair: ₹80</p>
              </div>
              <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-100 space-y-1">
                <div className="flex items-center gap-1 text-emerald-600">
                  <CheckCircle2 className="w-3 h-3" />
                  <span className="text-[8px] font-black uppercase tracking-widest">Hidden Gem</span>
                </div>
                <p className="text-[10px] font-bold text-slate-700 leading-tight">Forgotten stepwell on Johri Bazaar Road (0.3km)</p>
              </div>
              <div className="bg-orange-50 p-3 rounded-2xl border border-orange-100 space-y-1">
                <div className="flex items-center gap-1 text-orange-600">
                  <Utensils className="w-3 h-3" />
                  <span className="text-[8px] font-black uppercase tracking-widest">Must Eat</span>
                </div>
                <p className="text-[10px] font-bold text-slate-700 leading-tight">Dal Baati at LMB — open now</p>
              </div>
              <div className="bg-sky-50 p-3 rounded-2xl border border-sky-100 space-y-1">
                <div className="flex items-center gap-1 text-sky-600">
                  <Clock className="w-3 h-3" />
                  <span className="text-[8px] font-black uppercase tracking-widest">Crowd Tip</span>
                </div>
                <p className="text-[10px] font-bold text-slate-700 leading-tight">Amber Fort — best time: 7:00 AM (18% cap)</p>
              </div>
            </div>
            <button className="w-full py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 group">
              Tap to explore
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const AlertTicker = () => {
  const alerts = [
    "⚠️ Alert: Overcharging at Hawa Mahal parking — 2m ago",
    "⚠️ Alert: Fake guide near City Palace — 15m ago",
    "⚠️ Alert: Rickshaw scam at Railway Station — 45m ago",
  ];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % alerts.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-rose-600 text-white py-2 px-4 overflow-hidden whitespace-nowrap">
      <motion.div
        key={index}
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -20, opacity: 0 }}
        className="text-[10px] font-black uppercase tracking-widest text-center"
      >
        {alerts[index]}
      </motion.div>
    </div>
  );
};

const Translator = ({ currentLanguage }: { currentLanguage: 'English' | 'Hindi' }) => {
  const [text, setText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [sourceLang, setSourceLang] = useState(currentLanguage);
  const [targetLang, setTargetLang] = useState(currentLanguage === 'English' ? 'Hindi' : 'English');
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const translationTimeout = useRef<NodeJS.Timeout | null>(null);

  const handleTranslate = async (inputText: string) => {
    if (!inputText.trim()) {
      setTranslatedText('');
      return;
    }
    
    setIsTranslating(true);
    setError(null);
    try {
      const apiKey = (import.meta as any).env.VITE_GEMINI_API_KEY || (process.env as any).GEMINI_API_KEY || '';
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Translate the following text from ${sourceLang} to ${targetLang}. Only provide the translated text, nothing else.\n\nText: ${inputText}`,
      });
      setTranslatedText(response.text || 'Translation failed.');
    } catch (err: any) {
      console.error('Translation Error:', err);
      setError(err.message || 'Could not translate. Please check your connection.');
      setTranslatedText('');
    } finally {
      setIsTranslating(false);
    }
  };

  // Real-time translation with debounce
  useEffect(() => {
    if (translationTimeout.current) {
      clearTimeout(translationTimeout.current);
    }

    if (text.trim()) {
      translationTimeout.current = setTimeout(() => {
        handleTranslate(text);
      }, 800); // 800ms debounce
    } else {
      setTranslatedText('');
    }

    return () => {
      if (translationTimeout.current) clearTimeout(translationTimeout.current);
    };
  }, [text, sourceLang, targetLang]);

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = sourceLang === 'English' ? 'en-IN' : 'hi-IN';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setError(`Speech recognition error: ${event.error}`);
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setText(transcript);
    };

    recognition.start();
  };

  const swapLanguages = () => {
    const oldSource = sourceLang;
    const oldTarget = targetLang;
    setSourceLang(oldTarget);
    setTargetLang(oldSource);
    setText(translatedText);
    setTranslatedText(text);
  };

  const speak = (textToSpeak: string, lang: string) => {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = lang === 'English' ? 'en-IN' : 'hi-IN';
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="p-8 bg-sky-600 text-white rounded-b-[40px] shadow-lg space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <Languages className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-xl tracking-tight uppercase">Translator</h2>
              <p className="text-[10px] font-bold text-sky-100 uppercase tracking-widest">Live Voice & Text</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between bg-white/10 backdrop-blur-md p-4 rounded-3xl border border-white/10">
          <div className="flex-1">
            <select 
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              className="w-full bg-transparent text-sm font-black uppercase text-center focus:outline-none appearance-none cursor-pointer"
            >
              <option value="English" className="text-slate-800">English</option>
              <option value="Hindi" className="text-slate-800">Hindi</option>
              <option value="Spanish" className="text-slate-800">Spanish</option>
              <option value="French" className="text-slate-800">French</option>
              <option value="German" className="text-slate-800">German</option>
            </select>
            <div className="text-[8px] font-black text-sky-100 uppercase tracking-widest text-center mt-1">Source</div>
          </div>
          
          <button 
            onClick={swapLanguages}
            className="w-10 h-10 bg-white text-sky-600 rounded-full flex items-center justify-center shadow-lg mx-2 shrink-0"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <div className="flex-1">
            <select 
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="w-full bg-transparent text-sm font-black uppercase text-center focus:outline-none appearance-none cursor-pointer"
            >
              <option value="Hindi" className="text-slate-800">Hindi</option>
              <option value="English" className="text-slate-800">English</option>
              <option value="Spanish" className="text-slate-800">Spanish</option>
              <option value="French" className="text-slate-800">French</option>
              <option value="German" className="text-slate-800">German</option>
            </select>
            <div className="text-[8px] font-black text-sky-100 uppercase tracking-widest text-center mt-1">Target</div>
          </div>
        </div>
      </div>

      <div className="flex-1 p-6 space-y-6 overflow-y-auto no-scrollbar">
        {error && (
          <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex items-center gap-3 text-rose-600">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p className="text-xs font-bold uppercase tracking-tight">{error}</p>
            <button onClick={() => setError(null)} className="ml-auto"><X className="w-4 h-4" /></button>
          </div>
        )}

        <div className="space-y-4">
          <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 space-y-4 relative">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Input Text</label>
              <button 
                onClick={startListening}
                className={`p-2 rounded-full transition-all ${isListening ? 'bg-rose-500 text-white animate-pulse' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
              >
                {isListening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              </button>
            </div>
            <textarea 
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type or speak to translate..."
              className="w-full h-32 bg-slate-50 border-none rounded-2xl p-4 text-slate-800 font-medium focus:ring-2 focus:ring-sky-500/20 resize-none"
            />
            {isTranslating && (
              <div className="absolute bottom-10 right-10">
                <div className="w-5 h-5 border-2 border-sky-600/30 border-t-sky-600 rounded-full animate-spin"></div>
              </div>
            )}
          </div>

          {translatedText && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-50 p-6 rounded-[32px] border border-emerald-100 space-y-4"
            >
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Translation</label>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => speak(translatedText, targetLang)}
                    className="p-2 bg-white rounded-full text-emerald-600 shadow-sm hover:bg-emerald-100 transition-colors"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => navigator.clipboard.writeText(translatedText)}
                    className="text-[10px] font-black text-emerald-600 uppercase hover:underline"
                  >
                    Copy
                  </button>
                </div>
              </div>
              <p className="text-lg font-bold text-emerald-900 leading-relaxed">
                {translatedText}
              </p>
            </motion.div>
          )}
        </div>

        <div className="bg-sky-50 p-6 rounded-[32px] border border-sky-100 space-y-4">
          <h3 className="text-[10px] font-black text-sky-600 uppercase tracking-widest">Quick Phrases</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { en: 'How much?', hi: 'कितना हुआ?' },
              { en: 'Where is the temple?', hi: 'मंदिर कहाँ है?' },
              { en: 'Help me', hi: 'मेरी मदद करो' },
              { en: 'Thank you', hi: 'धन्यवाद' },
            ].map((phrase, i) => (
              <button 
                key={i}
                onClick={() => {
                  setText(phrase.en);
                  setTranslatedText(phrase.hi);
                }}
                className="p-4 bg-white rounded-2xl border border-sky-100 text-left hover:bg-sky-100 transition-colors group"
              >
                <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">{phrase.en}</div>
                <div className="text-xs font-black text-sky-600 group-hover:text-sky-700">{phrase.hi}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const FeatureRadar = ({ onFeatureClick, t }: { onFeatureClick: (name: string) => void, t: (key: string) => string }) => {
  const features = [
    { id: 'itihas', name: 'Itihas', sub: '(History)', icon: History, color: 'text-white', bg: 'bg-[#0D2B55]' },
    { id: 'budgetLab', name: 'Budget Lab', sub: '', icon: Calculator, color: 'text-white', bg: 'bg-[#D4AC0D]' },
    { id: 'utsav', name: 'Utsav', sub: '(Festivals)', icon: Music, color: 'text-white', bg: 'bg-[#CA6F1E]' },
    { id: 'foodScout', name: 'Food Scout', sub: '', icon: Utensils, color: 'text-white', bg: 'bg-[#1E8449]' },
    { id: 'safeStay', name: 'Safe Stay', sub: '', icon: ShieldCheck, color: 'text-white', bg: 'bg-[#148F77]' },
    { id: 'arLens', name: 'AR Lens', sub: '', icon: Camera, color: 'text-white', bg: 'bg-[#C0392B]' },
    { id: 'translator', name: 'Translator', sub: '', icon: Languages, color: 'text-white', bg: 'bg-sky-600' },
    { id: 'localScout', name: 'Local Scout', sub: '', icon: Search, color: 'text-white', bg: 'bg-indigo-600' },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2">{t('featureRadar')}</h3>
      <div className="grid grid-cols-3 gap-3">
        {features.map((f, i) => (
          <motion.button 
            key={i}
            whileTap={{ scale: 0.95 }}
            onClick={() => onFeatureClick(f.name)}
            className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center space-y-2"
          >
            <div className={`${f.bg} ${f.color} p-3 rounded-xl`}>
              <f.icon className="w-6 h-6" />
            </div>
            <div className="space-y-0">
              <div className="text-[11px] font-bold text-slate-800 leading-tight">{t(f.id)}</div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

const PackagesSection = () => {
  const [people, setPeople] = useState(1);
  const [bookingLoading, setBookingLoading] = useState<string | null>(null);

  const handleBook = async (pkg: Package) => {
    setBookingLoading(pkg.id);
    try {
      // Mock Booking
      console.log("Mock Booking for:", pkg.name);
      await new Promise(resolve => setTimeout(resolve, 1000));
      alert(`Booking request for ${pkg.name} sent successfully! (Mock)`);
    } catch (error) {
      console.error("Booking Error:", error);
      alert("Failed to book package. Please try again.");
    } finally {
      setBookingLoading(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div className="space-y-1">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Travel Packages</h2>
          <p className="text-2xl font-black text-slate-800 tracking-tight">Curated Experiences</p>
        </div>
        <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm">
          {[1, 2, 3, 4].map((n) => (
            <button
              key={n}
              onClick={() => setPeople(n)}
              className={`w-8 h-8 rounded-xl text-xs font-black transition-all ${
                people === n ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/20' : 'text-slate-400 hover:bg-slate-50'
              }`}
            >
              {n}
            </button>
          ))}
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2">People</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {PACKAGES.map((pkg) => (
          <motion.div
            key={pkg.id}
            whileHover={{ scale: 1.02 }}
            className="bg-white rounded-[32px] p-6 shadow-xl border border-slate-100 relative overflow-hidden group"
          >
            <div className={`absolute top-0 right-0 w-32 h-32 opacity-5 -mr-8 -mt-8 transition-transform group-hover:scale-110`}>
              {pkg.icon}
            </div>
            
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-2xl ${pkg.color}`}>
                  {pkg.icon}
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">{pkg.name}</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Starting Package</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-black text-slate-800">₹{(pkg.pricePerPerson * people).toLocaleString()}</div>
                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total for {people} {people === 1 ? 'Person' : 'People'}</div>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-slate-500 font-medium leading-relaxed">{pkg.description}</p>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-1.5 mb-1">
                    <MapPin className="w-3 h-3 text-sky-500" />
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Stay</span>
                  </div>
                  <p className="text-[11px] font-bold text-slate-700 leading-tight">{pkg.hotel}</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Utensils className="w-3 h-3 text-emerald-500" />
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Food</span>
                  </div>
                  <p className="text-[11px] font-bold text-slate-700 leading-tight">{pkg.food}</p>
                </div>
              </div>

              <button 
                onClick={() => handleBook(pkg)}
                disabled={bookingLoading === pkg.id}
                className="w-full py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10 flex items-center justify-center gap-2"
              >
                {bookingLoading === pkg.id ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  'Book This Experience'
                )}
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

const PlanAIChat = ({ onClose, setCurrentPage, initialPrompt }: { onClose: () => void, setCurrentPage: (page: Page) => void, initialPrompt?: string }) => {
  const [messages, setMessages] = useState<{ 
    role: 'user' | 'ai', 
    content: string, 
    type?: 'text' | 'trip',
    groundingLinks?: GroundingLink[],
    translation?: string
  }[]>([
    { role: 'ai', content: "Namaste! I'm PlanAI, your real-time India travel expert. I have access to live data across the entire country. Where would you like to explore today?" }
  ]);
  const [input, setInput] = useState('');
  const [liveTranslation, setLiveTranslation] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [chatLang, setChatLang] = useState<'English' | 'Hindi'>('English');
  const [showTranslator, setShowTranslator] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const hasInitialized = useRef(false);
  const translationTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (initialPrompt && !hasInitialized.current) {
      hasInitialized.current = true;
      handleSend(initialPrompt);
    }
  }, [initialPrompt]);

  // Live translation logic
  useEffect(() => {
    if (!showTranslator || !input.trim()) {
      setLiveTranslation('');
      return;
    }

    if (translationTimeout.current) clearTimeout(translationTimeout.current);

    translationTimeout.current = setTimeout(async () => {
      setIsTranslating(true);
      try {
        const apiKey = (import.meta as any).env.VITE_GEMINI_API_KEY || (process.env as any).GEMINI_API_KEY || '';
        const ai = new GoogleGenAI({ apiKey });
        const target = chatLang === 'English' ? 'Hindi' : 'English';
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: `Translate the following text to ${target}. Only provide the translated text.\n\nText: ${input}`,
        });
        setLiveTranslation(response.text || '');
      } catch (err) {
        console.error('Live translation error:', err);
      } finally {
        setIsTranslating(false);
      }
    }, 800);

    return () => {
      if (translationTimeout.current) clearTimeout(translationTimeout.current);
    };
  }, [input, chatLang, showTranslator]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;
    
    const userMessage = text.trim();
    const currentTranslation = liveTranslation;
    
    setMessages(prev => [...prev, { 
      role: 'user', 
      content: userMessage,
      translation: currentTranslation || undefined
    }]);
    setInput('');
    setLiveTranslation('');
    setIsTyping(true);

    try {
      // Get user location if possible for better maps grounding
      let location = null;
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
        });
        location = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude
        };
      } catch (e) {
        console.warn("Could not get location for AI context", e);
      }

      const apiKey = (import.meta as any).env.VITE_GEMINI_API_KEY || (process.env as any).GEMINI_API_KEY || '';
      const genAI = new GoogleGenAI({ apiKey });

      const response = await genAI.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: userMessage,
        config: {
          systemInstruction: `You are PlanAI, a real-time travel assistant for India. 
          You have access to the entire map of India and real-time information. 
          When a user asks for a trip plan (e.g., "plan a 1 hour trip to Vrindavan from my location"):
          1. Use Google Maps to calculate real-time travel time from their current location.
          2. Provide a concise, high-impact itinerary that fits their time constraint.
          3. Include "Must-Visit" famous spots like Prem Mandir, Banke Bihari, Radha Raman, and Barsana.
          4. Provide "Famous Food" recommendations.
          5. Provide "Fair Price" estimates for travel (auto/taxi) and food to prevent scams.
          6. Use Google Search to check for live events or crowd status.
          7. Format your response with clear headings and bullet points for instant readability.
          Always be helpful, polite, and culturally aware.`,
          tools: [{ googleMaps: {} }],
          toolConfig: location ? {
            retrievalConfig: {
              latLng: location
            }
          } : undefined
        },
      });

      const aiText = response.text || "I'm sorry, I couldn't process that request.";
      
      // Extract grounding links
      const groundingLinks: GroundingLink[] = [];
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        chunks.forEach((chunk: any) => {
          if (chunk.web) {
            groundingLinks.push({ uri: chunk.web.uri, title: chunk.web.title });
          }
          if (chunk.maps) {
            const snippets = chunk.maps.placeAnswerSources?.map((s: any) => s.reviewSnippets).flat().filter(Boolean);
            groundingLinks.push({ 
              uri: chunk.maps.uri, 
              title: chunk.maps.title,
              snippets: snippets && snippets.length > 0 ? snippets : undefined
            });
          }
        });
      }

      setMessages(prev => [...prev, { 
        role: 'ai', 
        content: aiText,
        groundingLinks: groundingLinks.length > 0 ? groundingLinks : undefined
      }]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { role: 'ai', content: "Namaste. I'm having a bit of trouble connecting to my real-time data right now. Please try again in a moment." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = chatLang === 'English' ? 'en-IN' : 'hi-IN';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
    };
    recognition.start();
  };

  return (
    <div className="fixed inset-0 z-[100] bg-white flex flex-col">
      {/* Header */}
      <div className="p-6 bg-sky-600 text-white flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
            <X className="w-5 h-5" />
          </button>
          <div>
            <h2 className="font-black text-lg uppercase tracking-tight">PlanAI Chat</h2>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
              <span className="text-[10px] font-bold text-sky-100 uppercase tracking-widest">Real-time Expert</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setChatLang(prev => prev === 'English' ? 'Hindi' : 'English')}
            className="px-3 py-1.5 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/10"
          >
            {chatLang}
          </button>
          <button 
            onClick={() => setShowTranslator(!showTranslator)}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${showTranslator ? 'bg-white text-sky-600' : 'bg-white/10 text-white'}`}
          >
            <Languages className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setCurrentPage('location')}
            className="p-2 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-full transition-colors text-emerald-400"
            title="Check Real-time Location"
          >
            <Navigation className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setMessages([{ role: 'ai', content: "Namaste! I've cleared our history. Where shall we explore next?" }])}
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-sky-300"
            title="Clear Chat"
          >
            <History className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length <= 1 && (
          <div className="space-y-3 py-4">
            <div className="flex items-center gap-2 px-2">
              <Zap className="w-3 h-3 text-amber-500" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Quick Actions</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                "Plan a 1-hour trip to Vrindavan",
                "Famous food in Jaipur",
                "Hidden gems near me",
                "Current festivals in Delhi"
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => handleSend(suggestion)}
                  className="px-4 py-2 bg-white border border-slate-200 rounded-2xl text-[11px] font-bold text-slate-600 hover:bg-sky-50 hover:border-sky-200 transition-all shadow-sm active:scale-95"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] p-4 rounded-2xl shadow-sm space-y-2 ${
              m.role === 'user' 
                ? 'bg-sky-600 text-white rounded-tr-none' 
                : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'
            }`}>
              <p className="text-sm font-medium leading-relaxed whitespace-pre-wrap">{m.content}</p>
              
              {m.translation && (
                <div className={`text-[10px] font-bold uppercase tracking-widest pt-2 border-t ${
                  m.role === 'user' ? 'text-sky-100 border-white/20' : 'text-slate-400 border-slate-100'
                }`}>
                  Translation: {m.translation}
                </div>
              )}

              {m.groundingLinks && m.groundingLinks.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-pulse"></div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em]">Live Grounding Sources</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {m.groundingLinks.map((link, idx) => (
                      <div key={idx} className="bg-slate-50 border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
                        <a 
                          href={link.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-center justify-between hover:bg-sky-50 p-3 transition-all active:scale-95"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-white rounded-xl flex items-center justify-center shadow-sm group-hover:bg-sky-500 group-hover:text-white transition-colors">
                              {link.uri.includes('google.com/maps') ? <MapPin className="w-4 h-4" /> : <Compass className="w-4 h-4" />}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-[11px] font-black text-slate-800 line-clamp-1">{link.title || 'View Location'}</span>
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{link.uri.includes('google.com/maps') ? 'Google Maps' : 'Web Search'}</span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-sky-500 group-hover:translate-x-1 transition-all" />
                        </a>
                        {link.snippets && link.snippets.length > 0 && (
                          <div className="px-3 pb-3 space-y-2 bg-white/50">
                            {link.snippets.map((snippet, sIdx) => (
                              <div key={sIdx} className="flex gap-2">
                                <div className="w-1 h-1 bg-sky-300 rounded-full mt-1.5 shrink-0"></div>
                                <p className="text-[10px] text-slate-500 italic leading-tight">"{snippet}"</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {m.type === 'trip' && (
                <div className="mt-4 space-y-4">
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-3">
                    <div className="flex items-center gap-2 text-sky-600">
                      <Navigation className="w-4 h-4" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Detailed Itinerary</span>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div className="w-2 h-2 bg-sky-500 rounded-full"></div>
                          <div className="w-0.5 h-full bg-sky-200"></div>
                        </div>
                        <div className="pb-2">
                          <div className="text-[10px] font-bold text-slate-400">09:00 AM - BEST TIME</div>
                          <div className="text-xs font-black">Amber Fort Exploration</div>
                          <div className="text-[10px] text-emerald-600 font-bold">FAIR PRICE: ₹200 (Entry)</div>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div className="w-2 h-2 bg-sky-500 rounded-full"></div>
                          <div className="w-0.5 h-full bg-sky-200"></div>
                        </div>
                        <div className="pb-2">
                          <div className="text-[10px] font-bold text-slate-400">01:00 PM</div>
                          <div className="text-xs font-black">Lunch at Rawat Mishtan</div>
                          <div className="text-[10px] text-emerald-600 font-bold">FAIR PRICE: ₹300/person</div>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div className="w-2 h-2 bg-sky-500 rounded-full"></div>
                        </div>
                        <div>
                          <div className="text-[10px] font-bold text-slate-400">04:00 PM</div>
                          <div className="text-xs font-black">Hawa Mahal Sunset</div>
                          <div className="text-[10px] text-emerald-600 font-bold">FAIR PRICE: ₹50 (Entry)</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Real Map Integration */}
                  <div className="h-32">
                    <MiniMap 
                      center={{ lat: 26.9124, lng: 75.7873 }} 
                      markers={[
                        { lat: 26.9239, lng: 75.8267, title: "Hawa Mahal" },
                        { lat: 26.9124, lng: 75.7873, title: "Jaipur City" }
                      ]}
                    />
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-slate-100 flex gap-1">
              <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]"></div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white border-t border-slate-100 space-y-4 pb-24">
        {showTranslator && liveTranslation && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 bg-sky-50 rounded-2xl border border-sky-100 flex items-center gap-3"
          >
            <Languages className="w-4 h-4 text-sky-600" />
            <div className="flex-1">
              <div className="text-[8px] font-black text-sky-400 uppercase tracking-widest">Live Translation</div>
              <div className="text-xs font-bold text-sky-800">{liveTranslation}</div>
            </div>
            {isTranslating && <div className="w-3 h-3 border border-sky-600/30 border-t-sky-600 rounded-full animate-spin"></div>}
          </motion.div>
        )}
        <div className="flex items-center gap-2">
          <button 
            onClick={startListening}
            className={`p-3 rounded-full transition-all ${isListening ? 'bg-rose-500 text-white animate-pulse' : 'bg-slate-100 text-slate-500'}`}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend(input)}
            placeholder={chatLang === 'English' ? "Ask PlanAI..." : "PlanAI से पूछें..."}
            className="flex-1 bg-slate-100 border-none rounded-full px-4 py-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
          />
          <button 
            onClick={() => handleSend(input)}
            className="p-3 bg-sky-600 text-white rounded-full shadow-lg shadow-sky-600/20"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

const PriceVerifier = () => {
  const routesLibrary = useMapsLibrary('routes');
  const [step, setStep] = useState<'calc' | 'report'>('calc');
  const [from, setFrom] = useState('Current Location');
  const [to, setTo] = useState('');
  const [transport, setTransport] = useState('Auto');
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationResult, setCalculationResult] = useState<{
    distance: string;
    distanceValue: number;
    duration: string;
    fare: number;
    baseFare: number;
    perKm: number;
  } | null>(null);

  const transportOptions = [
    { id: 'Auto', icon: Navigation, color: 'bg-emerald-500', base: 30, perKm: 12 },
    { id: 'E-Rickshaw', icon: Zap, color: 'bg-amber-500', base: 20, perKm: 8 },
    { id: 'Cab', icon: Car, color: 'bg-sky-500', base: 80, perKm: 20 },
    { id: 'Metro', icon: Train, color: 'bg-indigo-500', base: 20, perKm: 3 },
    { id: 'Bus', icon: Bus, color: 'bg-rose-500', base: 10, perKm: 2 },
  ];

  const calculateFare = async () => {
    if (!to) return;
    
    if (!routesLibrary) {
      alert("Maps library is still loading. Please wait a moment.");
      return;
    }

    setIsCalculating(true);
    setShowBreakdown(false);

    const applyFareResult = (distanceKm: number, durationText: string, isEstimated: boolean = false) => {
      const selectedTransport = transportOptions.find(t => t.id === transport) || transportOptions[0];
      const fare = Math.round(selectedTransport.base + (distanceKm * selectedTransport.perKm));
      
      setCalculationResult({
        distance: `${distanceKm.toFixed(1)} km${isEstimated ? ' (est.)' : ''}`,
        distanceValue: distanceKm,
        duration: durationText,
        fare: fare,
        baseFare: selectedTransport.base,
        perKm: selectedTransport.perKm
      });
      setShowBreakdown(true);
    };

    try {
      const service = new routesLibrary.DirectionsService();
      const origin = from === 'Current Location' ? 'Vrindavan' : from;
      
      service.route(
        {
          origin: origin,
          destination: to,
          travelMode: google.maps.TravelMode.DRIVING,
        },
        async (response, status) => {
          if (status === 'OK' && response) {
            const leg = response.routes[0].legs[0];
            if (leg) {
              applyFareResult((leg.distance?.value || 0) / 1000, leg.duration?.text || '0 mins');
            }
          } else if (status === 'REQUEST_DENIED' || status === 'OVER_QUERY_LIMIT') {
            // Fallback to Geocoding + Spherical Distance if Directions API is disabled/denied
            console.warn("Directions API denied. Falling back to Geocoding + Spherical Distance.");
            try {
              const geocoder = new google.maps.Geocoder();
              const [originRes, destRes] = await Promise.all([
                new Promise<google.maps.GeocoderResult[]>((res, rej) => geocoder.geocode({ address: origin }, (r, s) => s === 'OK' ? res(r!) : rej(s))),
                new Promise<google.maps.GeocoderResult[]>((res, rej) => geocoder.geocode({ address: to }, (r, s) => s === 'OK' ? res(r!) : rej(s)))
              ]);

              const distMeters = google.maps.geometry.spherical.computeDistanceBetween(
                originRes[0].geometry.location,
                destRes[0].geometry.location
              );
              
              // Add 30% buffer for road distance vs straight line
              const roadDistKm = (distMeters / 1000) * 1.3;
              applyFareResult(roadDistKm, "~" + Math.round(roadDistKm * 3) + " mins", true);
            } catch (fallbackError) {
              console.error("Fallback calculation failed:", fallbackError);
              alert("Could not calculate fare. Please ensure 'Directions API' and 'Geocoding API' are enabled in your Google Cloud Console.");
            }
          } else {
            alert(`Error: ${status}. Try specific locations like "Prem Mandir, Vrindavan".`);
          }
          setIsCalculating(false);
        }
      );
    } catch (error) {
      console.error("Fare Calculation Error:", error);
      setIsCalculating(false);
      alert("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F8F6F0]">
      <div className="p-6 bg-[#0D2B55] text-white rounded-b-[40px] shadow-lg">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg overflow-hidden">
            <img src="/input_file_5.png" alt="Price" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
          <div>
            <h2 className="font-black text-xl tracking-tight uppercase">Fair Price Engine</h2>
            <p className="text-[10px] font-bold text-sky-300 uppercase tracking-widest">Vrindavan Real-time Rates</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 w-2 h-2 bg-emerald-500 rounded-full"></div>
            <input 
              type="text" 
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="w-full bg-white/10 border border-white/10 rounded-2xl py-3 pl-10 pr-4 text-sm font-bold focus:outline-none focus:bg-white/20 transition-all"
              placeholder="From"
            />
          </div>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 w-2 h-2 bg-rose-500 rounded-full"></div>
            <input 
              type="text" 
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="w-full bg-white/10 border border-white/10 rounded-2xl py-3 pl-10 pr-4 text-sm font-bold focus:outline-none focus:bg-white/20 transition-all"
              placeholder="To (e.g. Prem Mandir)"
            />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
        <div className="space-y-3">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">Select Transport</h3>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
            {transportOptions.map((opt) => (
              <button
                key={opt.id}
                onClick={() => {
                  setTransport(opt.id);
                  if (showBreakdown) calculateFare(); // Recalculate if already showing
                }}
                className={`px-4 py-3 rounded-2xl flex items-center gap-2 transition-all whitespace-nowrap border ${
                  transport === opt.id 
                    ? 'bg-[#148F77] text-white border-[#148F77] shadow-lg shadow-teal-500/20' 
                    : 'bg-white text-slate-600 border-slate-100'
                }`}
              >
                <opt.icon className="w-4 h-4" />
                <span className="text-xs font-black uppercase tracking-widest">{opt.id}</span>
              </button>
            ))}
          </div>
        </div>

        <button 
          onClick={calculateFare}
          disabled={!to || isCalculating}
          className="w-full py-5 bg-[#0D2B55] text-white rounded-[32px] font-black uppercase tracking-[0.2em] shadow-xl disabled:opacity-50 disabled:grayscale transition-all active:scale-95 flex items-center justify-center gap-3"
        >
          {isCalculating ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Calculating...
            </>
          ) : 'Calculate Fair Fare'}
        </button>

        {showBreakdown && calculationResult && (
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-white rounded-[32px] border-2 border-[#148F77] overflow-hidden shadow-2xl"
          >
            <div className="bg-[#148F77] p-4 flex justify-between items-center">
              <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Vrindavan Fair Fare</span>
              <div className="bg-white/20 px-2 py-0.5 rounded text-[8px] font-black text-white uppercase">Verified ✓</div>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-400 uppercase">
                  <span>Minimum Fare</span>
                  <span className="text-slate-800">₹{calculationResult.baseFare}</span>
                </div>
                <div className="flex justify-between text-xs font-bold text-slate-400 uppercase">
                  <span>Per KM Rate</span>
                  <span className="text-slate-800">₹{calculationResult.perKm}</span>
                </div>
                <div className="flex justify-between text-xs font-bold text-slate-400 uppercase">
                  <span>Distance</span>
                  <span className="text-slate-800">{calculationResult.distance}</span>
                </div>
                <div className="flex justify-between text-xs font-bold text-slate-400 uppercase">
                  <span>Est. Time</span>
                  <span className="text-slate-800">{calculationResult.duration}</span>
                </div>
                <div className="h-px bg-slate-100 my-2"></div>
                <div className="flex justify-between items-end">
                  <span className="text-sm font-black text-slate-800 uppercase">Fair Total</span>
                  <span className="text-3xl font-black text-[#1E8449]">₹{calculationResult.fare}</span>
                </div>
                <div className="text-[10px] font-bold text-rose-500 uppercase tracking-widest text-right">Scam Threshold: &gt; ₹{Math.round(calculationResult.fare * 1.5)}</div>
              </div>

              <div className="bg-rose-50 p-4 rounded-2xl border border-rose-100 space-y-2">
                <div className="flex items-center gap-2 text-rose-600">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Route Intelligence</span>
                </div>
                <p className="text-[10px] font-bold text-slate-600 leading-relaxed">
                  Real-time data suggests high demand. 
                  <span className="text-rose-600"> Do not pay more than ₹{Math.round(calculationResult.fare * 1.2)} even in peak hours.</span>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button 
                  onClick={() => setStep('report')}
                  className="py-3 bg-rose-50 text-rose-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-rose-100"
                >
                  Report Scam
                </button>
                <button className="py-3 bg-[#148F77] text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-teal-500/20">
                  Share Rate
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 'report' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-slate-900/90 backdrop-blur-md flex items-end"
          >
            <motion.div 
              initial={{ y: 500 }}
              animate={{ y: 0 }}
              className="w-full bg-white rounded-t-[40px] p-8 space-y-6"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-black text-slate-800 tracking-tight uppercase">Report Overcharge</h3>
                <button onClick={() => setStep('calc')} className="p-2 bg-slate-100 rounded-full"><X className="w-5 h-5" /></button>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount Demanded</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-slate-400">₹</span>
                    <input type="number" className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-8 pr-4 font-black text-xl" placeholder="250" />
                  </div>
                </div>
                
                <div className="bg-emerald-50 p-4 rounded-2xl flex justify-between items-center">
                  <span className="text-xs font-bold text-emerald-700 uppercase">Verified Fair Fare</span>
                  <span className="text-xl font-black text-emerald-700">₹{calculationResult?.fare || 68}</span>
                </div>

                <div className="flex gap-4">
                  <button className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-2">
                    <Camera className="w-5 h-5" />
                    Snap Photo
                  </button>
                  <button className="flex-1 py-4 bg-[#C0392B] text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-red-500/20">
                    Submit Report
                  </button>
                </div>
                <p className="text-[8px] text-center text-slate-400 font-bold uppercase tracking-[0.2em]">GPS Location Auto-stamped • Verified Report #TXN-8821X</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

const HeritageScreen = () => {
  return (
    <div className="flex flex-col h-full bg-[#0D2B55] text-white">
      <div className="relative h-[60%] overflow-hidden">
        <img 
          src="https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&q=80&w=800" 
          alt="Hawa Mahal" 
          className="w-full h-full object-cover opacity-60"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D2B55] via-transparent to-transparent"></div>
        
        <div className="absolute top-8 left-8 right-8 flex justify-between items-center">
          <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 flex items-center gap-2">
            <History className="w-4 h-4 text-sky-400" />
            <span className="text-[10px] font-black uppercase tracking-widest">Visual Novel Mode</span>
          </div>
          <button className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/10">
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        <div className="absolute bottom-12 left-8 right-8 space-y-4">
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="bg-white/10 backdrop-blur-xl p-6 rounded-[32px] border border-white/10 space-y-4"
          >
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-6 bg-amber-400 rounded-full"></div>
              <h3 className="text-lg font-black tracking-tight uppercase">The King's Secret</h3>
            </div>
            <p className="text-sm font-medium leading-relaxed text-slate-200">
              "In 1799, Maharaja Sawai Pratap Singh built this 'Palace of Winds' not just for beauty, but so the royal ladies could watch the city without being seen..."
            </p>
            <div className="flex gap-3">
              <button className="flex-1 py-3 bg-amber-400 text-[#0D2B55] rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-amber-400/20">
                Continue Story
              </button>
              <button className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/10">
                <Download className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-t-[40px] p-8 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-black text-slate-800 tracking-tight uppercase">Heritage Quests</h2>
          <div className="bg-amber-100 text-amber-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
            3/5 Complete
          </div>
        </div>

        <div className="space-y-4">
          {[
            { title: 'The Royal Courtyard', xp: '+250 XP', status: 'Locked', icon: Lock },
            { title: 'Echoes of the Past', xp: '+150 XP', status: 'Active', icon: Flame },
          ].map((quest, i) => (
            <div key={i} className="bg-slate-50 p-4 rounded-3xl border border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                  <quest.icon className={`w-6 h-6 ${quest.status === 'Active' ? 'text-sky-600' : 'text-slate-300'}`} />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-800 uppercase">{quest.title}</h4>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{quest.xp}</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-300" />
            </div>
          ))}
        </div>

        <button className="w-full py-4 bg-[#0D2B55] text-white rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-xl">
          <Camera className="w-5 h-5" />
          Launch AR Overlay
        </button>
      </div>
    </div>
  );
};

const FoodScreen = () => {
  return (
    <div className="flex flex-col h-full bg-[#F8F6F0]">
      <div className="p-8 bg-[#C0392B] text-white rounded-b-[40px] shadow-lg space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-xl tracking-tight uppercase">Food Scout</h2>
              <p className="text-[10px] font-bold text-rose-200 uppercase tracking-widest">Verified Street Eats</p>
            </div>
          </div>
          <button className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center border border-white/10">
            <QrCode className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-white/10 backdrop-blur-md p-4 rounded-3xl border border-white/10 flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-400 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-400/20">
            <Flame className="w-6 h-6 text-[#C0392B]" />
          </div>
          <div className="flex-1">
            <div className="text-[10px] font-black text-rose-200 uppercase tracking-widest">Trending Now</div>
            <div className="text-sm font-black uppercase">Pyaaz Kachori @ Rawat</div>
          </div>
          <div className="text-right">
            <div className="text-xs font-black">₹45</div>
            <div className="text-[8px] font-bold text-rose-200 uppercase">Per Piece</div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar">
        <div className="space-y-4">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">Hygiene Verified</h3>
          <div className="grid grid-cols-1 gap-4">
            {[
              { name: 'Laxmi Mishthan Bhandar', dish: 'Rajasthani Thali', rating: 4.8, price: '₹₹', img: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&q=80&w=400' },
              { name: 'Pandit Kulfi', dish: 'Matka Kulfi', rating: 4.9, price: '₹', img: 'https://images.unsplash.com/photo-1501443762994-82bd5dabb892?auto=format&fit=crop&q=80&w=400' },
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-[32px] overflow-hidden shadow-lg border border-slate-100 flex">
                <img src={item.img} alt={item.name} className="w-32 h-32 object-cover" referrerPolicy="no-referrer" />
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <h4 className="text-xs font-black text-slate-800 uppercase leading-tight">{item.name}</h4>
                      <div className="flex items-center gap-1 text-amber-500">
                        <Star className="w-3 h-3 fill-current" />
                        <span className="text-[10px] font-black">{item.rating}</span>
                      </div>
                    </div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">{item.dish}</p>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Verified ✓</span>
                    <span className="text-[10px] font-black text-slate-800">{item.price}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button className="w-full py-5 bg-[#C0392B] text-white rounded-[32px] font-black uppercase tracking-[0.2em] shadow-xl flex items-center justify-center gap-3">
          <Camera className="w-5 h-5" />
          AR Menu Scanner
        </button>
      </div>
    </div>
  );
};

const FestivalScreen = () => {
  const [activeCity, setActiveCity] = useState<'Jaipur' | 'Vrindavan'>('Jaipur');
  
  const festivals = {
    Jaipur: [
      { title: 'Gangaur Festival', description: 'Traditional procession of Goddess Gauri through the Old City.', time: 'Starts in 2h 15m', type: 'Main Event', color: 'bg-indigo-600' },
      { title: 'Puppet Show @ Bagore Ki Haveli', time: '6:30 PM', type: 'Cultural', color: 'bg-rose-500' },
      { title: 'Live Sufi Night @ Chokhi Dhani', time: '8:00 PM', type: 'Music', color: 'bg-amber-500' },
      { title: 'Light & Sound Show @ Amber', time: '7:00 PM', type: 'Show', color: 'bg-sky-500' },
    ],
    Vrindavan: [
      { title: 'Holi Mahotsav', description: 'The world-famous festival of colors at Banke Bihari Temple.', time: 'Live Now', type: 'Main Event', color: 'bg-rose-600' },
      { title: 'Sandhya Aarti @ ISKCON', time: '7:00 PM', type: 'Spiritual', color: 'bg-orange-500' },
      { title: 'Raas Leela Performance', time: '6:00 PM', type: 'Dance', color: 'bg-purple-500' },
      { title: 'Yamuna Aarti @ Vishram Ghat', time: '6:45 PM', type: 'Spiritual', color: 'bg-blue-500' },
    ]
  };

  const currentFestivals = festivals[activeCity];
  const mainEvent = currentFestivals[0];

  return (
    <div className="flex flex-col h-full bg-[#0D2B55] text-white">
      <div className="p-8 space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Music className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-xl tracking-tight uppercase">Utsav Radar</h2>
              <p className="text-[10px] font-bold text-sky-300 uppercase tracking-widest">Live Events & Festivals</p>
            </div>
          </div>
          <div className="flex gap-2">
            {(['Jaipur', 'Vrindavan'] as const).map(city => (
              <button 
                key={city}
                onClick={() => setActiveCity(city)}
                className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${activeCity === city ? 'bg-white text-indigo-900 border-white' : 'bg-white/10 text-white border-white/10'}`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>

        <div className={`bg-gradient-to-br ${mainEvent.color} to-purple-700 p-6 rounded-[32px] shadow-2xl relative overflow-hidden`}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
          <div className="relative z-10 space-y-4">
            <div className="bg-white/20 w-fit px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest">{mainEvent.type}</div>
            <div className="space-y-1">
              <h3 className="text-2xl font-black tracking-tight uppercase">{mainEvent.title}</h3>
              <p className="text-xs font-medium text-indigo-100">{mainEvent.description}</p>
            </div>
            <div className="flex justify-between items-end">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-indigo-200" />
                <span className="text-[10px] font-black uppercase tracking-widest">{mainEvent.time}</span>
              </div>
              <button className="bg-white text-indigo-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg">
                Get Directions
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-t-[40px] p-8 space-y-8 overflow-y-auto no-scrollbar">
        <div className="space-y-4">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">Upcoming Today</h3>
          <div className="space-y-4">
            {currentFestivals.slice(1).map((event, i) => (
              <div key={i} className="flex items-center gap-4 p-4 rounded-3xl border border-slate-100 hover:bg-slate-50 transition-colors">
                <div className={`w-12 h-12 ${event.color} rounded-2xl flex items-center justify-center text-white shadow-lg`}>
                  <Music className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h4 className="text-xs font-black text-slate-800 uppercase leading-tight">{event.title}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{event.type}</span>
                    <div className="w-1 h-1 bg-slate-200 rounded-full"></div>
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{event.time}</span>
                  </div>
                </div>
                <button className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const HotelScreen = () => {
  return (
    <div className="flex flex-col h-full bg-[#F8F6F0]">
      <div className="p-8 bg-[#148F77] text-white rounded-b-[40px] shadow-lg space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-xl tracking-tight uppercase">Safe Stay</h2>
              <p className="text-[10px] font-bold text-teal-100 uppercase tracking-widest">Verified Accommodations</p>
            </div>
          </div>
          <button className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center border border-white/10">
            <Award className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-white/10 backdrop-blur-md p-4 rounded-3xl border border-white/10 flex items-center gap-4">
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg overflow-hidden">
            <img src="/input_file_4.png" alt="Safety" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
          <div className="flex-1">
            <div className="text-[10px] font-black text-teal-100 uppercase tracking-widest">Safety Shield Active</div>
            <div className="text-sm font-black uppercase">24/7 Support Enabled</div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar">
        <div className="space-y-4">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">Top Rated Stays</h3>
          <div className="space-y-6">
            {[
              { name: 'The Raj Palace', type: 'Heritage Hotel', safety: '98%', price: '₹15,000', img: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=400' },
              { name: 'Zostel Jaipur', type: 'Premium Hostel', safety: '95%', price: '₹800', img: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&q=80&w=400' },
            ].map((hotel, i) => (
              <div key={i} className="bg-white rounded-[40px] overflow-hidden shadow-xl border border-slate-100 group">
                <div className="relative h-48">
                  <img src={hotel.img} alt={hotel.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-black text-[#148F77] uppercase tracking-widest shadow-lg">
                    {hotel.safety} Safety
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-lg font-black text-slate-800 uppercase tracking-tight">{hotel.name}</h4>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{hotel.type}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-black text-[#148F77]">{hotel.price}</div>
                      <div className="text-[8px] font-bold text-slate-400 uppercase">Per Night</div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="flex-1 py-3 bg-[#148F77] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-teal-500/20">
                      Book Safely
                    </button>
                    <button className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100 text-slate-400">
                      <ShieldCheck className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const ARLens = ({ onClose }: { onClose: () => void }) => {
  return (
    <div className="fixed inset-0 z-[100] bg-black overflow-hidden flex flex-col">
      {/* Simulated Camera Feed */}
      <img 
        src="https://images.unsplash.com/photo-1590050752117-23a9d7f28d31?auto=format&fit=crop&q=80&w=800" 
        alt="AR View" 
        className="absolute inset-0 w-full h-full object-cover opacity-80"
        referrerPolicy="no-referrer"
      />

      {/* Scanning UI */}
      <div className="relative flex-1 flex items-center justify-center">
        <div className="w-72 h-72 border-2 border-sky-400/50 rounded-[40px] relative">
          <div className="absolute -top-2 -left-2 w-12 h-12 border-t-4 border-l-4 border-sky-400 rounded-tl-2xl"></div>
          <div className="absolute -top-2 -right-2 w-12 h-12 border-t-4 border-r-4 border-sky-400 rounded-tr-2xl"></div>
          <div className="absolute -bottom-2 -left-2 w-12 h-12 border-b-4 border-l-4 border-sky-400 rounded-bl-2xl"></div>
          <div className="absolute -bottom-2 -right-2 w-12 h-12 border-b-4 border-r-4 border-sky-400 rounded-br-2xl"></div>
          
          <motion.div 
            animate={{ top: ['0%', '100%', '0%'] }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="absolute left-0 right-0 h-1 bg-sky-400 shadow-[0_0_30px_rgba(56,189,248,0.8)]"
          />
        </div>

        {/* Floating Tags */}
        <motion.div 
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute top-1/4 right-10 bg-white/90 backdrop-blur-md p-3 rounded-2xl shadow-2xl border border-white/20 flex items-center gap-3"
        >
          <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
            <IndianRupee className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[8px] font-black text-slate-400 uppercase">Fair Fare</div>
            <div className="text-sm font-black text-slate-800">₹80-120</div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-1/3 left-10 bg-rose-500/90 backdrop-blur-md p-3 rounded-2xl shadow-2xl border border-white/20 flex items-center gap-3 text-white"
        >
          <AlertTriangle className="w-5 h-5" />
          <div>
            <div className="text-[8px] font-black uppercase">Scam Risk</div>
            <div className="text-sm font-black">HIGH (82%)</div>
          </div>
        </motion.div>
      </div>

      {/* Controls */}
      <div className="p-8 space-y-6 bg-gradient-to-t from-black/80 to-transparent">
        <div className="flex justify-between items-center">
          <button onClick={onClose} className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/10">
            <X className="w-6 h-6" />
          </button>
          <div className="bg-sky-600 px-6 py-3 rounded-full text-xs font-black text-white uppercase tracking-widest shadow-xl shadow-sky-600/20 flex items-center gap-2">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            AI Vision Active
          </div>
          <button className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/10">
            <Zap className="w-6 h-6" />
          </button>
        </div>

        <div className="bg-white rounded-[32px] p-6 space-y-4 shadow-2xl">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Detected Object</h3>
              <div className="text-xl font-black text-slate-800 tracking-tight uppercase">Auto Rickshaw</div>
            </div>
            <div className="bg-emerald-100 text-emerald-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
              Verified
            </div>
          </div>
          <p className="text-xs font-medium text-slate-500 leading-relaxed">
            "This vehicle is a standard Jaipur Auto. Fair rates for a 5km trip should be between ₹100-150. Avoid drivers demanding more than ₹250."
          </p>
          <button className="w-full py-4 bg-sky-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-sky-600/20">
            Confirm & Verify Fare
          </button>
        </div>
      </div>
    </div>
  );
};

const DiscoverFeed = ({ city, user, visitedPlaces, setVisitedPlaces }: { city: string, user: MockUser | null, visitedPlaces: any[], setVisitedPlaces: (v: any[]) => void }) => {
  const [filter, setFilter] = useState<'all' | 'history' | 'event' | 'food' | 'mandhir'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dynamicFeed, setDynamicFeed] = useState<FeedItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [cachedLocations, setCachedLocations] = useState<string[]>(() => {
    const keys = Object.keys(localStorage);
    return keys
      .filter(key => key.startsWith('discover_'))
      .map(key => key.replace('discover_', ''));
  });
  const isOffline = useOffline();
  const placesLib = useMapsLibrary('places');

  const saveToCache = (location: string, data: FeedItem[]) => {
    const loc = location.toLowerCase();
    localStorage.setItem(`discover_${loc}`, JSON.stringify(data));
    setCachedLocations(prev => {
      if (prev.includes(loc)) return prev;
      return [...prev, loc];
    });
  };

  const fetchRealTimeInsights = async (location: string) => {
    if (isOffline) {
      const cached = localStorage.getItem(`discover_${location.toLowerCase()}`);
      if (cached) {
        setDynamicFeed(JSON.parse(cached));
      } else {
        setDynamicFeed([]);
      }
      return;
    }

    setIsSearching(true);
    try {
      const apiKey = (import.meta as any).env.VITE_GEMINI_API_KEY || (process.env as any).GEMINI_API_KEY || '';
      const genAI = new GoogleGenAI({ apiKey });

      const response = await genAI.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `List 5-6 famous places, current events, or trending food spots in ${location} right now. 
        Include historical sites, live festivals/events, and popular local eateries.
        For each, provide:
        - A catchy title (e.g., "Itihas (History)", "Utsav (Live Event)", "Swaad (Local Food)")
        - The name of the place/event
        - A brief, engaging description
        - A "meta" info (e.g., "Rating: 4.5 ★" or "Happening Now!")
        - Whether it is a "live" event or currently trending.
        - A list of "Must Eat" items if it's a food spot.
        Return ONLY a structured JSON array of objects that matches the FeedItem interface. No other text.`,
        config: {
          tools: [{ googleSearch: {} }],
        }
      });

      const text = response.text || "[]";
      // Extract JSON from potential markdown code blocks
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      const data = JSON.parse(jsonMatch ? jsonMatch[0] : (text.startsWith('[') ? text : "[]"));
      
      if (data && data.length > 0) {
        const processed = data.map((item: any, idx: number) => {
          const baseId = item.id || `ai-${idx}`;
          let image = item.image || `https://picsum.photos/seed/${baseId}/800/400`;
          
          // Specific image injections
          if (item.subtitle?.toLowerCase().includes('mandir') || item.subtitle?.toLowerCase().includes('temple')) {
            image = 'https://images.unsplash.com/photo-1590050752117-23a9d7f28d31?auto=format&fit=crop&q=80&w=800';
          }
          if (item.subtitle?.toLowerCase().includes('pandit kulfi')) {
            image = 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?auto=format&fit=crop&q=80&w=800';
          }

          return {
            ...item,
            id: `${baseId}-${idx}`, // Ensure absolute uniqueness
            image: image
          };
        });
        setDynamicFeed(processed);
        saveToCache(location, processed);
      }
    } catch (error) {
      console.error("Gemini Discover Error:", error);
      // Fallback to Places API if Gemini fails
      handlePlacesSearch(location);
    } finally {
      setIsSearching(false);
    }
  };

  const handlePlacesSearch = async (query: string) => {
    if (!placesLib || !window.google || isOffline) return;
    setIsSearching(true);
    try {
      // Fallback to legacy PlacesService as "Places API (New)" might not be enabled
      const service = new (google.maps.places as any).PlacesService(document.createElement('div'));
      const request = {
        query: query,
        fields: ['name', 'formatted_address', 'photos', 'rating', 'user_ratings_total', 'types', 'place_id'],
      };

      service.textSearch(request, (results: any, status: any) => {
        if (status === (google.maps.places as any).PlacesServiceStatus.OK && results) {
          const newItems: FeedItem[] = results.map((place: any, index: number) => {
            let type: 'history' | 'event' | 'food' = 'history';
            if (place.types?.includes('restaurant') || place.types?.includes('food')) type = 'food';
            if (place.types?.includes('event_venue') || place.types?.includes('stadium')) type = 'event';
            
            const placeId = place.place_id || `place-${index}`;
            return {
              id: `${placeId}-${index}`, // Ensure absolute uniqueness
              type,
              title: type === 'history' ? 'Itihas (History)' : type === 'event' ? 'Utsav (Live Event)' : 'Swaad (Local Food)',
              subtitle: place.name || 'Unknown Place',
              description: place.formatted_address || 'No description available.',
              image: place.photos?.[0]?.getUrl() || `https://picsum.photos/seed/${placeId}/800/400`,
              reviews: place.user_ratings_total,
              meta: place.rating ? `Rating: ${place.rating} ★` : undefined,
            };
          });
          setDynamicFeed(newItems);
          saveToCache(query, newItems);
        } else {
          setDynamicFeed([]);
        }
        setIsSearching(false);
      });
    } catch (e) {
      console.error("Places Search Error:", e);
      setIsSearching(false);
    }
  };

  useEffect(() => {
    fetchRealTimeInsights(city);
  }, [city]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    fetchRealTimeInsights(searchQuery);
  };

  const filteredFeed = filter === 'all' 
    ? [...FAMOUS_MANDHIRS, ...dynamicFeed] 
    : [...FAMOUS_MANDHIRS, ...dynamicFeed].filter(item => item.type === filter);

  const filterButtons = [
    { id: 'all', label: 'All' },
    { id: 'mandhir', label: 'Mandhirs' },
    { id: 'history', label: 'History' },
    { id: 'event', label: 'Event' },
    { id: 'food', label: 'Food' },
  ];

  return (
    <div className="space-y-6 p-6 pb-24">
      <div className="bg-sky-600 rounded-[40px] p-6 flex items-center gap-6 shadow-2xl shadow-sky-600/20">
        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg overflow-hidden">
          <img src="/input_file_7.png" alt="Discover" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
        </div>
        <div className="flex-1">
          <div className="text-[10px] font-black text-sky-100 uppercase tracking-widest">Real-time Grounding</div>
          <div className="text-sm font-black uppercase">Live Insights Active</div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Explore: {searchQuery || 'Vrindavan'}</h2>
          <div className="flex items-center gap-2">
            {isOffline && (
              <div className="flex items-center gap-1 bg-amber-100 text-amber-600 px-2 py-1 rounded-full">
                <Clock className="w-3 h-3" />
                <span className="text-[8px] font-black uppercase tracking-widest">Offline Mode</span>
              </div>
            )}
            <Search className={`w-5 h-5 ${isSearching ? 'text-sky-600 animate-pulse' : 'text-slate-400'}`} />
          </div>
        </div>

        <form onSubmit={handleSearch} className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for famous places..."
            className="w-full bg-white border border-slate-100 rounded-2xl py-3 pl-12 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all shadow-sm"
          />
        </form>

        {cachedLocations.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-slate-400 px-1">
              <Clock className="w-3 h-3" />
              <span className="text-[9px] font-black uppercase tracking-widest">Previously Visited</span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {cachedLocations.map((loc) => (
                <button
                  key={loc}
                  onClick={() => {
                    setSearchQuery(loc);
                    fetchRealTimeInsights(loc);
                  }}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl text-[10px] font-bold text-slate-600 whitespace-nowrap transition-all flex items-center gap-1.5"
                >
                  <MapPin className="w-2.5 h-2.5 text-sky-500" />
                  {loc.charAt(0).toUpperCase() + loc.slice(1)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        {filterButtons.map((btn) => (
          <button
            key={btn.id}
            onClick={() => setFilter(btn.id as any)}
            className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
              filter === btn.id 
                ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/20' 
                : 'bg-white text-slate-400 border border-slate-100 hover:bg-slate-50'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {filter === 'mandhir' && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative h-40 rounded-[32px] overflow-hidden shadow-xl"
        >
          <img 
            src="/input_file_8.png" 
            alt="Spiritual Vrindavan" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-orange-900/80 to-transparent flex flex-col justify-end p-6">
            <h3 className="text-white text-xl font-black uppercase tracking-tight">Dharmik Darshan</h3>
            <p className="text-orange-100 text-[10px] font-bold uppercase tracking-widest">Explore the Spiritual Heart of Vrindavan</p>
          </div>
        </motion.div>
      )}

      <AnimatePresence mode="popLayout">
        {isSearching ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <div className="w-10 h-10 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Searching for local gems...</p>
          </div>
        ) : filteredFeed.length > 0 ? (
          filteredFeed.map((item) => (
            <motion.div 
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-[32px] overflow-hidden shadow-lg border border-slate-100"
            >
              <img 
                src={item.image} 
                alt={item.title} 
                className="w-full h-48 object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded-lg ${
                      item.type === 'history' ? 'bg-amber-100 text-amber-600' : 
                      item.type === 'mandhir' ? 'bg-orange-100 text-orange-600' :
                      item.type === 'event' ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'
                    }`}>
                      {item.type === 'history' ? <History className="w-4 h-4" /> : 
                       item.type === 'mandhir' ? <MapPin className="w-4 h-4" /> :
                       item.type === 'event' ? <Music className="w-4 h-4" /> : <Utensils className="w-4 h-4" />}
                    </div>
                    <span className="text-xs font-black uppercase tracking-widest text-slate-400">{item.title}</span>
                  </div>
                  {item.isLive && (
                    <div className="flex items-center gap-1.5 bg-rose-500 text-white px-2 py-1 rounded-full animate-pulse">
                      <div className="w-1 h-1 bg-white rounded-full"></div>
                      <span className="text-[8px] font-black uppercase tracking-widest">Live Now</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <h3 className="text-xl font-black text-slate-800 leading-tight">{item.subtitle}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed line-clamp-2">{item.description}</p>
                </div>

                {(item.meta || item.price) && (
                  <div className="pt-2 border-t border-slate-50 flex flex-wrap gap-4 items-center justify-between">
                    <div className="flex flex-wrap gap-4">
                      {item.meta && <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.meta}</div>}
                      {item.price && <div className="text-[10px] font-black text-emerald-600 uppercase tracking-wider">{item.price}</div>}
                      {item.reviews && <div className="text-[10px] font-bold text-amber-500 uppercase tracking-wider">★ ★ ★ ★ ★ {item.reviews} Reviews</div>}
                    </div>
                    <button 
                      onClick={async () => {
                        if (!user) return;
                        try {
                          const newVisited = {
                            id: Date.now().toString(),
                            uid: user.uid,
                            placeName: item.subtitle,
                            visitedAt: new Date().toISOString()
                          };
                          const updatedVisited = [...visitedPlaces, newVisited];
                          setVisitedPlaces(updatedVisited);
                          localStorage.setItem(`visited_${user.uid}`, JSON.stringify(updatedVisited));
                          alert(`Marked ${item.subtitle} as visited!`);
                        } catch (error) {
                          console.error("Error marking as visited:", error);
                        }
                      }}
                      className="p-2 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100 transition-colors"
                      title="Mark as Visited"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {item.history && (
                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <div className="space-y-1">
                      <span className="text-[10px] font-black text-orange-600 uppercase tracking-widest">History & Significance</span>
                      <p className="text-xs text-slate-600 leading-relaxed italic">"{item.history}"</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      {item.founder && (
                        <div className="space-y-0.5">
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Founder</span>
                          <p className="text-[11px] font-bold text-slate-700">{item.founder}</p>
                        </div>
                      )}
                      {item.established && (
                        <div className="space-y-0.5">
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Established</span>
                          <p className="text-[11px] font-bold text-slate-700">{item.established}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ))
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-400 font-bold">No places found. Try searching for something else!</p>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const BudgetOptimizer = ({ user, setUserBudget }: { user: MockUser | null, setUserBudget: (b: any) => void }) => {
  const [budget, setBudget] = useState(2500);
  const [spending, setSpending] = useState({
    hotels: 1200,
    food: 450,
    transport: 300,
    entry: 150
  });

  useEffect(() => {
    if (user) {
      const savedBudget = localStorage.getItem(`budget_${user.uid}`);
      if (savedBudget) {
        const parsed = JSON.parse(savedBudget);
        setBudget(parsed.dailyBudget);
        setSpending(parsed.spending);
      }
    }
  }, [user]);

  const totalSpent = (Object.values(spending) as number[]).reduce((a, b) => a + b, 0);
  const remaining = budget - totalSpent;

  const handleUpdateBudget = async () => {
    if (!user) return;
    try {
      const budgetData = {
        uid: user.uid,
        dailyBudget: budget,
        spending: spending,
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem(`budget_${user.uid}`, JSON.stringify(budgetData));
      setUserBudget(budgetData);
      alert('Budget updated successfully!');
    } catch (error) {
      console.error("Error updating budget:", error);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F1F5F9]">
      <div className="p-8 bg-slate-900 text-white rounded-b-[40px] shadow-2xl space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sky-500 rounded-full flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-xl tracking-tight uppercase">Budget Lab</h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Smart Spending Optimizer</p>
            </div>
          </div>
          <button onClick={handleUpdateBudget} className="bg-sky-500 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg">
            Save Plan
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-end">
            <div className="space-y-1">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Daily Limit</span>
              <div className="text-3xl font-black">₹{budget}</div>
            </div>
            <div className="text-right space-y-1">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Remaining</span>
              <div className={`text-xl font-black ${remaining < 500 ? 'text-rose-500' : 'text-emerald-500'}`}>₹{remaining}</div>
            </div>
          </div>
          <input 
            type="range" 
            min="500" 
            max="10000" 
            step="100"
            value={budget}
            onChange={(e) => setBudget(parseInt(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
          />
        </div>
      </div>

      <div className="flex-1 p-8 space-y-8 overflow-y-auto no-scrollbar">
        <div className="space-y-4">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">Spending Breakdown</h3>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(spending).map(([key, value]) => (
              <div key={key} className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{key}</span>
                  <div className="w-6 h-6 bg-slate-50 rounded-lg flex items-center justify-center">
                    {key === 'hotels' && <HomeIcon className="w-3 h-3 text-sky-500" />}
                    {key === 'food' && <Utensils className="w-3 h-3 text-orange-500" />}
                    {key === 'transport' && <Car className="w-3 h-3 text-emerald-500" />}
                    {key === 'entry' && <ShieldCheck className="w-3 h-3 text-purple-500" />}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-lg font-black text-slate-800">₹</span>
                  <input 
                    type="number"
                    value={value}
                    onChange={(e) => setSpending({...spending, [key]: parseInt(e.target.value) || 0})}
                    className="w-full text-lg font-black text-slate-800 focus:outline-none bg-transparent"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-sky-50 p-6 rounded-[32px] border border-sky-100 space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-sky-600" />
            <h3 className="text-[10px] font-black text-sky-600 uppercase tracking-widest">AI Recommendation</h3>
          </div>
          <p className="text-xs font-medium text-slate-600 leading-relaxed">
            "Your food spending is slightly above average for Jaipur. Try local street food near Johari Bazaar to save ₹200/day while getting a more authentic experience."
          </p>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<MockUser | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [chatInitialPrompt, setChatInitialPrompt] = useState<string | undefined>(undefined);
  const [mapError, setMapError] = useState(false);
  const [profilePic, setProfilePic] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<string[]>(['Budget', 'Culture']);
  const [currentCity, setCurrentCity] = useState("Jaipur");
  const [language, setLanguage] = useState<'English' | 'Hindi'>('English');
  const [visitedPlaces, setVisitedPlaces] = useState<any[]>([]);
  const [userBudget, setUserBudget] = useState<any>(null);
  const isOffline = useOffline();

  useEffect(() => {
    // Mock Auth Check
    const savedUser = localStorage.getItem('mock_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      setIsLoggedIn(true);
      setProfilePic(parsedUser.photoURL);
      
      // Load mock preferences
      const savedPrefs = localStorage.getItem(`prefs_${parsedUser.uid}`);
      if (savedPrefs) {
        setPreferences(JSON.parse(savedPrefs));
      }

      // Load mock visited places
      const savedVisited = localStorage.getItem(`visited_${parsedUser.uid}`);
      if (savedVisited) {
        setVisitedPlaces(JSON.parse(savedVisited));
      }

      // Load mock budget
      const savedBudget = localStorage.getItem(`budget_${parsedUser.uid}`);
      if (savedBudget) {
        setUserBudget(JSON.parse(savedBudget));
      }
    }
  }, []);

  const t = (key: string) => {
    const translations: any = {
      English: {
        home: 'Home',
        price: 'Price',
        location: 'Location',
        discover: 'Discover',
        budget: 'Budget',
        profile: 'Profile',
        translator: 'Translator',
        welcome: 'Welcome to Vrindavan',
        scamRadar: 'Scam Radar',
        featureRadar: 'Feature Radar',
        itihas: 'Itihas',
        budgetLab: 'Budget Lab',
        utsav: 'Utsav',
        foodScout: 'Food Scout',
        safeStay: 'Safe Stay',
        arLens: 'AR Lens',
        localScout: 'Local Scout'
      },
      Hindi: {
        home: 'होम',
        price: 'कीमत',
        location: 'स्थान',
        discover: 'खोजें',
        budget: 'बजट',
        profile: 'प्रोफ़ाइल',
        translator: 'अनुवादक',
        welcome: 'वृंदावन में आपका स्वागत है',
        scamRadar: 'स्कैम रडार',
        featureRadar: 'फीचर रडार',
        itihas: 'इतिहास',
        budgetLab: 'बजट लैब',
        utsav: 'उत्सव',
        foodScout: 'फूड स्काउट',
        safeStay: 'सेफ स्टे',
        arLens: 'एआर लेंस',
        localScout: 'लोकल स्काउट'
      }
    };
    return translations[language][key] || key;
  };

  useEffect(() => {
    const handleAuthFailure = () => {
      console.error('Map Auth Failure Event Received');
      setMapError(true);
    };
    window.addEventListener('google-maps-auth-failure', handleAuthFailure);
    return () => window.removeEventListener('google-maps-auth-failure', handleAuthFailure);
  }, []);

  const handleFeatureClick = (name: string) => {
    switch (name) {
      case 'Itihas':
        setCurrentPage('heritage');
        break;
      case 'Budget Lab':
        setCurrentPage('budget');
        break;
      case 'Utsav':
        setCurrentPage('festival');
        break;
      case 'Safe Stay':
        setCurrentPage('hotel');
        break;
      case 'Food Scout':
        setCurrentPage('food');
        break;
      case 'Translator':
        setCurrentPage('translator');
        break;
      case 'AR Lens':
        setCurrentPage('ar-lens');
        break;
      case 'Local Scout':
        setChatInitialPrompt("What are some hidden gems and verified local favorites near my current location?");
        setCurrentPage('plan-ai');
        break;
      default:
        setCurrentPage('home');
    }
  };

  const apiKey = (import.meta as any).env.VITE_GOOGLE_MAPS_API_KEY || "AIzaSyCD8VgYcxh5-4mRyIcZSVoDGPIKleMTlZ0";

  if (!isLoggedIn) {
    return <AuthScreen onLogin={(userData) => {
      setUser(userData);
      setIsLoggedIn(true);
      localStorage.setItem('mock_user', JSON.stringify(userData));
    }} />;
  }

  return (
    <APIProvider apiKey={apiKey} libraries={['places', 'marker', 'geometry', 'routes']}>
      <div className="h-screen bg-[#F8FAFC] font-sans text-slate-900 flex flex-col max-w-md mx-auto shadow-2xl relative overflow-hidden">
        {isOffline && (
          <div className="bg-amber-500 text-white px-4 py-1.5 flex items-center justify-center gap-2 z-[100]">
            <Clock className="w-3 h-3" />
            <span className="text-[10px] font-black uppercase tracking-widest">Offline Mode: Using Cached Data</span>
          </div>
        )}
        {mapError && (
          <div className="fixed inset-0 z-[9999] bg-slate-900/95 backdrop-blur-md flex items-center justify-center p-8 text-center">
            <div className="space-y-6 max-w-sm">
              <div className="w-20 h-20 bg-rose-500/20 rounded-full flex items-center justify-center mx-auto border border-rose-500/40">
                <AlertCircle className="w-10 h-10 text-rose-500" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-white tracking-tight uppercase">API Activation Required</h2>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Your API key is valid, but the <b>Maps JavaScript API</b> is not enabled in your Google Cloud project. This is a configuration setting in your console, not a bug in the code.
                </p>
              </div>
              <div className="p-4 bg-slate-800 rounded-2xl border border-slate-700 text-left space-y-3">
                <h3 className="text-xs font-bold text-sky-400 uppercase tracking-widest">Required Steps:</h3>
                <ol className="text-xs text-slate-300 space-y-2 list-decimal ml-4">
                  <li>Open the <a href="https://console.cloud.google.com/google/maps-apis/api-list" target="_blank" className="text-sky-400 underline font-bold">Maps API Library</a></li>
                  <li>Ensure the correct project is selected in the top dropdown</li>
                  <li>Click <b>"Enable"</b> for <b>Maps JavaScript API</b></li>
                  <li>Also enable <b>Directions API</b>, <b>Places API (New)</b> and <b>Geocoding API</b></li>
                </ol>
                <div className="pt-4 border-t border-slate-700/50">
                  <p className="text-[10px] text-slate-500 font-mono mb-2">
                    Current Key: {apiKey.substring(0, 8)}...{apiKey.substring(apiKey.length - 4)}
                  </p>
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(apiKey);
                      alert('API Key copied to clipboard!');
                    }}
                    className="text-[10px] text-sky-400 hover:text-sky-300 underline uppercase tracking-widest font-bold"
                  >
                    Copy API Key
                  </button>
                </div>
              </div>
              <button 
                onClick={() => window.location.reload()}
                className="w-full py-4 bg-sky-500 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-sky-500/20"
              >
                Retry Connection
              </button>
            </div>
          </div>
        )}
      {/* Main Content */}
      <main className={`flex-1 ${currentPage === 'location' ? 'overflow-hidden' : 'overflow-y-auto'}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {currentPage === 'home' && (
              <div className="flex flex-col h-full">
                <div className="flex-1 p-6 space-y-8 overflow-y-auto no-scrollbar pb-24">
                  <CityRecapCard />
                  <PackagesSection />
                  <ScamRadar />
                  <FeatureRadar onFeatureClick={handleFeatureClick} t={t} />
                </div>
                <AlertTicker />
              </div>
            )}
            {currentPage === 'price' && <PriceVerifier />}
            {currentPage === 'heritage' && <HeritageScreen />}
            {currentPage === 'food' && <FoodScreen />}
            {currentPage === 'festival' && <FestivalScreen />}
            {currentPage === 'hotel' && <HotelScreen />}
            {currentPage === 'translator' && <Translator currentLanguage={language} />}
            {currentPage === 'ar-lens' && <ARLens onClose={() => setCurrentPage('home')} />}
            {currentPage === 'discover' && <DiscoverFeed city={currentCity} user={user} visitedPlaces={visitedPlaces} setVisitedPlaces={setVisitedPlaces} />}
            {currentPage === 'budget' && <BudgetOptimizer user={user} setUserBudget={setUserBudget} />}
            {currentPage === 'plan-ai' && <PlanAIChat onClose={() => { setCurrentPage('home'); setChatInitialPrompt(undefined); }} setCurrentPage={setCurrentPage} initialPrompt={chatInitialPrompt} />}
            {currentPage === 'location' && <TrafficMap onCityChange={setCurrentCity} />}
            {currentPage === 'profile' && (
              <div className="p-6 flex flex-col h-full space-y-8 overflow-y-auto no-scrollbar">
                <div className="flex flex-col items-center space-y-4">
                  <div className="relative group">
                    <div className="w-32 h-32 rounded-full bg-slate-100 border-4 border-white shadow-xl overflow-hidden flex items-center justify-center">
                      {profilePic ? (
                        <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-16 h-16 text-slate-300" />
                      )}
                    </div>
                    <label className="absolute bottom-1 right-1 w-10 h-10 bg-sky-600 text-white rounded-full flex items-center justify-center border-4 border-white cursor-pointer shadow-lg hover:bg-sky-500 transition-colors">
                      <Camera className="w-5 h-5" />
                      <input 
                        type="file" 
                        className="hidden" 
                        accept="image/*" 
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file && user) {
                            const url = URL.createObjectURL(file);
                            setProfilePic(url);
                            const updatedUser = { ...user, photoURL: url };
                            setUser(updatedUser);
                            localStorage.setItem('mock_user', JSON.stringify(updatedUser));
                          }
                        }}
                      />
                    </label>
                  </div>
                  <div className="text-center">
                    <h2 className="text-2xl font-black text-slate-800 tracking-tight">{user?.displayName || 'Explorer'}</h2>
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Explorer Level {visitedPlaces.length > 5 ? 'Elite' : visitedPlaces.length > 2 ? 'Pro' : 'Novice'}</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Places Visited</h3>
                    <div className="space-y-3">
                      {visitedPlaces.length > 0 ? (
                        visitedPlaces.map((place, i) => (
                          <div key={i} className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
                            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
                              <CheckCircle2 className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                              <h4 className="text-xs font-black text-slate-800 uppercase">{place.placeName}</h4>
                              <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                                {place.visitedAt?.toDate ? place.visitedAt.toDate().toLocaleDateString() : 'Recently'}
                              </p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                          <Compass className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">No places visited yet</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Travel Preferences</h3>
                    <div className="flex flex-wrap gap-2">
                      {['Budget', 'Luxury', 'Adventure', 'Foodie', 'Culture', 'Nature', 'History', 'Events'].map((pref) => (
                        <button
                          key={pref}
                          onClick={async () => {
                            if (!user) return;
                            let newPrefs;
                            if (preferences.includes(pref)) {
                              newPrefs = preferences.filter(p => p !== pref);
                            } else {
                              newPrefs = [...preferences, pref];
                            }
                            setPreferences(newPrefs);
                            localStorage.setItem(`prefs_${user.uid}`, JSON.stringify(newPrefs));
                          }}
                          className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
                            preferences.includes(pref) 
                            ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/20' 
                            : 'bg-white text-slate-600 border border-slate-100'
                          }`}
                        >
                          {pref}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 space-y-4">
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Account Settings</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-3 bg-white rounded-2xl border border-slate-100">
                        <span className="text-xs font-bold text-slate-500 uppercase">Email</span>
                        <span className="text-xs font-medium text-slate-800">{user?.email}</span>
                      </div>
                      <button 
                        onClick={() => setLanguage(language === 'English' ? 'Hindi' : 'English')}
                        className="flex justify-between items-center p-3 bg-white rounded-2xl border border-slate-100 w-full group hover:border-sky-200 transition-colors"
                      >
                        <span className="text-xs font-bold text-slate-500 uppercase">Language</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-sky-600 uppercase tracking-widest">{language}</span>
                          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-sky-400" />
                        </div>
                      </button>
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      setUser(null);
                      setIsLoggedIn(false);
                      localStorage.removeItem('mock_user');
                    }}
                    className="w-full py-4 bg-rose-50 text-rose-600 rounded-[32px] font-black uppercase tracking-widest border border-rose-100 hover:bg-rose-100 transition-colors flex items-center justify-center gap-2"
                  >
                    <LogOut className="w-5 h-5" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating AI Button */}
      {currentPage !== 'plan-ai' && (
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setCurrentPage('plan-ai')}
          className="absolute bottom-28 right-6 z-50 w-14 h-14 bg-sky-600 text-white rounded-full shadow-2xl shadow-sky-600/40 flex items-center justify-center border-4 border-white"
        >
          <div className="absolute inset-0 rounded-full bg-sky-400 animate-ping opacity-20"></div>
          <MessageSquare className="w-6 h-6" />
        </motion.button>
      )}

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/80 backdrop-blur-xl border-t border-slate-100 px-4 py-4 flex justify-between items-center z-50">
        <NavButton active={currentPage === 'home'} icon={HomeIcon} label={t('home')} onClick={() => setCurrentPage('home')} />
        <NavButton active={currentPage === 'price'} icon={IndianRupee} label={t('price')} onClick={() => setCurrentPage('price')} />
        <NavButton active={currentPage === 'location'} icon={Navigation} label={t('location')} onClick={() => setCurrentPage('location')} />
        <NavButton active={currentPage === 'discover'} icon={Compass} label={t('discover')} onClick={() => setCurrentPage('discover')} />
        <NavButton active={currentPage === 'budget'} icon={Wallet} label={t('budget')} onClick={() => setCurrentPage('budget')} />
        <NavButton active={currentPage === 'profile'} icon={User} label={t('profile')} onClick={() => setCurrentPage('profile')} />
      </nav>
    </div>
    </APIProvider>
  );
}

const NavButton = ({ active, icon: Icon, label, onClick }: { active: boolean, icon: any, label: string, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-sky-600 scale-110' : 'text-slate-400'}`}
  >
    <Icon className={`w-5 h-5 ${active ? 'fill-sky-600/10' : ''}`} />
    <span className="text-[9px] font-black uppercase tracking-tighter">{label}</span>
  </button>
);
