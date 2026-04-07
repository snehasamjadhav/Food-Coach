import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Utensils, 
  Dumbbell, 
  User, 
  LogOut, 
  Menu, 
  X,
  ChevronRight,
  Flame,
  Target,
  Scale,
  Activity,
  Plus,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// --- UTILS ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- AUTH CONTEXT ---
interface UserData {
  id: string;
  name: string;
  email: string;
  age: number;
  gender: string;
  weight: number;
  height: number;
  goal: string;
}

interface AuthContextType {
  user: UserData | null;
  loading: boolean;
  login: (user: UserData) => void;
  logout: () => void;
  updateUser: (user: UserData) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/user')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        setUser(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const login = (userData: UserData) => setUser(userData);
  const logout = () => {
    fetch('/api/logout', { method: 'POST' }).then(() => setUser(null));
  };
  const updateUser = (userData: UserData) => setUser(userData);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

// --- COMPONENTS ---

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;
  if (!user) return <Navigate to="/login" />;
  return <>{children}</>;
};

const Sidebar = () => {
  const { logout, user } = useAuth();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Meal Planner', path: '/meal-planner', icon: Utensils },
    { name: 'Workout', path: '/workout', icon: Dumbbell },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md"
      >
        {isOpen ? <X /> : <Menu />}
      </button>

      <div className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-100 transform transition-transform duration-300 ease-in-out lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-full flex flex-col p-6">
          <div className="flex items-center gap-3 mb-10">
            <div className="p-2 bg-emerald-600 rounded-xl">
              <Utensils className="text-white w-6 h-6" />
            </div>
            <span className="font-bold text-xl tracking-tight">Food Coach</span>
          </div>

          <nav className="flex-1 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium",
                  location.pathname === item.path 
                    ? "bg-emerald-50 text-emerald-700" 
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <item.icon className="w-5 h-5" />
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="pt-6 border-t border-slate-100">
            <div className="flex items-center gap-3 mb-6 px-4">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600">
                {user?.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate">{user?.name}</p>
                <p className="text-xs text-slate-400 truncate">{user?.goal}</p>
              </div>
            </div>
            <button 
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-rose-500 hover:bg-rose-50 transition-all font-medium"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

// --- PAGES ---

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        login(data);
        navigate('/');
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-emerald-50 to-teal-100 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex p-3 bg-emerald-600 rounded-2xl mb-4">
            <Utensils className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold">Welcome Back</h1>
          <p className="text-slate-500">Log in to your Smart Food Coach</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-bold text-slate-700">Email</label>
            <input 
              type="email" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-hidden"
              placeholder="you@example.com"
              required
            />
          </div>
          <div>
            <label className="text-sm font-bold text-slate-700">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-hidden"
              placeholder="••••••••"
              required
            />
          </div>
          {error && <p className="text-rose-500 text-sm font-medium">{error}</p>}
          <button 
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center"
          >
            {loading ? <Loader2 className="animate-spin" /> : 'Login'}
          </button>
        </form>
        <p className="text-center mt-6 text-slate-500">
          Don't have an account? <Link to="/signup" className="text-emerald-600 font-bold">Sign up</Link>
        </p>
      </motion.div>
    </div>
  );
};

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', age: '', gender: 'Male', weight: '', height: '', goal: 'Healthy Living'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok) {
        login(data);
        navigate('/');
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-emerald-50 to-teal-100 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-2xl"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Create Account</h1>
          <p className="text-slate-500">Start your health journey today</p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="text-sm font-bold text-slate-700">Full Name</label>
            <input 
              type="text" 
              required
              className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200"
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-slate-700">Email</label>
            <input 
              type="email" 
              required
              className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200"
              onChange={e => setFormData({...formData, email: e.target.value})}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-slate-700">Password</label>
            <input 
              type="password" 
              required
              className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200"
              onChange={e => setFormData({...formData, password: e.target.value})}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-slate-700">Age</label>
            <input 
              type="number" 
              required
              className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200"
              onChange={e => setFormData({...formData, age: e.target.value})}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-slate-700">Gender</label>
            <select 
              className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200"
              onChange={e => setFormData({...formData, gender: e.target.value})}
            >
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-bold text-slate-700">Weight (kg)</label>
            <input 
              type="number" 
              required
              className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200"
              onChange={e => setFormData({...formData, weight: e.target.value})}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-slate-700">Height (cm)</label>
            <input 
              type="number" 
              required
              className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200"
              onChange={e => setFormData({...formData, height: e.target.value})}
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-sm font-bold text-slate-700">Fitness Goal</label>
            <select 
              className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200"
              onChange={e => setFormData({...formData, goal: e.target.value})}
            >
              <option>Healthy Living</option>
              <option>Weight Loss</option>
              <option>Muscle Gain</option>
            </select>
          </div>
          <div className="md:col-span-2 pt-4">
            {error && <p className="text-rose-500 text-sm mb-4">{error}</p>}
            <button 
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg"
            >
              {loading ? <Loader2 className="animate-spin mx-auto" /> : 'Create Account'}
            </button>
          </div>
        </form>
        <p className="text-center mt-6 text-slate-500">
          Already have an account? <Link to="/login" className="text-emerald-600 font-bold">Login</Link>
        </p>
      </motion.div>
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  
  // Rule-based calculations
  const calculateBMR = () => {
    if (!user) return 0;
    // Mifflin-St Jeor Equation
    let bmr = 10 * user.weight + 6.25 * user.height - 5 * user.age;
    bmr = user.gender === 'Male' ? bmr + 5 : bmr - 161;
    return Math.round(bmr);
  };

  const dailyCals = () => {
    const bmr = calculateBMR();
    if (user?.goal === 'Weight Loss') return bmr + 200; // Light activity deficit
    if (user?.goal === 'Muscle Gain') return bmr + 800; // Surplus
    return bmr + 500; // Maintenance
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Welcome back, {user?.name}! 👋</h1>
        <p className="text-slate-500">Here's your health summary for today.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-orange-50 text-orange-600 rounded-2xl">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Daily Target</p>
            <p className="text-2xl font-bold">{dailyCals()} kcal</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Current Goal</p>
            <p className="text-2xl font-bold">{user?.goal}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Health Status</p>
            <p className="text-2xl font-bold">Active</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Recommended Meals</h2>
            <Link to="/meal-planner" className="text-emerald-600 text-sm font-bold flex items-center gap-1">
              Plan Meals <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-4">
            {[
              { time: 'Breakfast', meal: 'Oatmeal with Berries', cals: 350 },
              { time: 'Lunch', meal: 'Grilled Chicken Salad', cals: 520 },
              { time: 'Dinner', meal: 'Baked Salmon & Asparagus', cals: 480 },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{item.time}</p>
                  <p className="font-bold text-slate-800">{item.meal}</p>
                </div>
                <span className="text-sm font-bold text-slate-500">{item.cals} kcal</span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Weight Progress</h2>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Last 30 Days</span>
          </div>
          <div className="h-48 flex items-end gap-2 px-2">
            {[65, 68, 72, 70, 74, 73, 75].map((val, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <div 
                  className="w-full bg-emerald-100 rounded-t-lg transition-all hover:bg-emerald-500"
                  style={{ height: `${(val / 80) * 100}%` }}
                ></div>
                <span className="text-[10px] font-bold text-slate-400">W{i+1}</span>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-6 border-t border-slate-50 flex justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase">Start</p>
              <p className="text-lg font-bold">78 kg</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-slate-400 uppercase">Current</p>
              <p className="text-lg font-bold text-emerald-600">{user?.weight} kg</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

const MealPlanner = () => {
  const { user } = useAuth();
  const [food, setFood] = useState('');
  const [dietType, setDietType] = useState('Veg');
  const [allergies, setAllergies] = useState('');
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<any>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/meal-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ food, goal: user?.goal, dietType, allergies })
      });
      const data = await res.json();
      if (res.ok) {
        setPlan(data);
      } else {
        console.error(data.error || 'Failed to generate meal plan');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Smart Meal Planner</h1>
        <p className="text-slate-500">AI-powered meal suggestions based on your profile.</p>
      </header>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
        <form onSubmit={handleGenerate} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="text-sm font-bold text-slate-700">Recent Food / Cravings</label>
            <input 
              type="text" 
              placeholder="e.g. Chicken, Tofu, Pasta..."
              className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200"
              value={food}
              onChange={e => setFood(e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-slate-700">Diet Type</label>
            <select 
              className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200"
              value={dietType}
              onChange={e => setDietType(e.target.value)}
            >
              <option>Veg</option>
              <option>Non-Veg</option>
              <option>Vegan</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-bold text-slate-700">Allergies (Optional)</label>
            <input 
              type="text" 
              placeholder="e.g. Peanuts, Dairy"
              className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200"
              value={allergies}
              onChange={e => setAllergies(e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <button 
              disabled={loading}
              className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" /> : <><Plus className="w-5 h-5" /> Generate Meal Plan</>}
            </button>
          </div>
        </form>
      </div>

      {plan && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
            <h3 className="text-xl font-bold">Daily Suggestions</h3>
            <div className="space-y-4">
              {plan.mealSuggestions && Object.entries(plan.mealSuggestions).map(([time, meal]: any) => (
                <div key={time} className="p-4 bg-slate-50 rounded-2xl">
                  <p className="text-xs font-bold text-emerald-600 uppercase mb-1">{time}</p>
                  <p className="font-bold text-slate-800">{meal}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
              <h3 className="text-xl font-bold mb-4">Nutritional Target</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Total Calories</span>
                  <span className="font-bold">{plan.nutrition?.calories || 0} kcal</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 w-3/4"></div>
                </div>
                <div className="grid grid-cols-3 gap-4 pt-2">
                  <div className="text-center">
                    <p className="text-xs font-bold text-slate-400 uppercase">Protein</p>
                    <p className="font-bold">{plan.nutrition?.macros?.protein || 0}g</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-bold text-slate-400 uppercase">Carbs</p>
                    <p className="font-bold">{plan.nutrition?.macros?.carbs || 0}g</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-bold text-slate-400 uppercase">Fat</p>
                    <p className="font-bold">{plan.nutrition?.macros?.fat || 0}g</p>
                  </div>
                </div>
              </div>
            </div>

            {plan.warnings && (
              <div className="bg-amber-50 border border-amber-100 p-6 rounded-3xl flex gap-4">
                <AlertCircle className="text-amber-600 shrink-0" />
                <div>
                  <p className="font-bold text-amber-900">Safety Warning</p>
                  <p className="text-sm text-amber-800">{plan.warnings}</p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
};

const Workout = () => {
  const [workout, setWorkout] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/workout')
      .then(res => res.ok ? res.json() : Promise.reject('Failed to fetch workout'))
      .then(data => {
        setWorkout(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="flex items-center justify-center p-20"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Your Workout Routine</h1>
          <p className="text-slate-500">Customized split for your fitness goals.</p>
        </div>
        <div className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full text-sm font-bold">
          {workout?.type || 'N/A'}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-xl font-bold mb-6">Today's Exercises</h3>
            <div className="space-y-4">
              {workout?.exercises && workout.exercises.map((ex: string, i: number) => (
                <div key={i} className="flex items-center gap-4 p-4 hover:bg-slate-50 rounded-2xl transition-colors group">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-500 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                    {i + 1}
                  </div>
                  <span className="font-medium text-slate-700">{ex}</span>
                </div>
              ))}
              {!workout?.exercises && <p className="text-slate-500 italic">No exercises found for your goal.</p>}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-lg">
            <div className="flex items-center gap-3 mb-6">
              <Activity className="text-emerald-400" />
              <h3 className="text-xl font-bold">Session Info</h3>
            </div>
            <div className="space-y-6">
              <div>
                <p className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-1">Duration</p>
                <p className="text-3xl font-bold">{workout?.duration || 'N/A'}</p>
              </div>
              <div>
                <p className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-1">Intensity</p>
                <p className="text-xl font-bold">Moderate-High</p>
              </div>
              <button className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-4 rounded-2xl transition-all">
                Start Session
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) setFormData(user);
  }, [user]);

  const calculateBMI = () => {
    if (!user) return 0;
    const heightInMeters = user.height / 100;
    return (user.weight / (heightInMeters * heightInMeters)).toFixed(1);
  };

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-blue-600 bg-blue-50' };
    if (bmi < 25) return { label: 'Normal', color: 'text-emerald-600 bg-emerald-50' };
    if (bmi < 30) return { label: 'Overweight', color: 'text-amber-600 bg-amber-50' };
    return { label: 'Obese', color: 'text-rose-600 bg-rose-50' };
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/user', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok) {
        updateUser(data);
        setIsEditing(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!formData) return null;

  const bmi = Number(calculateBMI());
  const category = getBMICategory(bmi);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Your Profile</h1>
          <p className="text-slate-500">Manage your personal information and goals.</p>
        </div>
        <button 
          onClick={() => setIsEditing(!isEditing)}
          className="px-6 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-50 transition-all"
        >
          {isEditing ? 'Cancel' : 'Edit Profile'}
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <form onSubmit={handleUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-bold text-slate-700">Full Name</label>
                <input 
                  type="text" 
                  disabled={!isEditing}
                  className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200 disabled:bg-slate-50"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700">Email</label>
                <input 
                  type="email" 
                  disabled
                  className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50"
                  value={formData.email}
                />
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700">Age</label>
                <input 
                  type="number" 
                  disabled={!isEditing}
                  className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200 disabled:bg-slate-50"
                  value={formData.age}
                  onChange={e => setFormData({...formData, age: e.target.value})}
                />
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700">Gender</label>
                <select 
                  disabled={!isEditing}
                  className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200 disabled:bg-slate-50"
                  value={formData.gender}
                  onChange={e => setFormData({...formData, gender: e.target.value})}
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700">Weight (kg)</label>
                <input 
                  type="number" 
                  disabled={!isEditing}
                  className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200 disabled:bg-slate-50"
                  value={formData.weight}
                  onChange={e => setFormData({...formData, weight: e.target.value})}
                />
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700">Height (cm)</label>
                <input 
                  type="number" 
                  disabled={!isEditing}
                  className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200 disabled:bg-slate-50"
                  value={formData.height}
                  onChange={e => setFormData({...formData, height: e.target.value})}
                />
              </div>
              <div className="md:col-span-2">
                <label className="text-sm font-bold text-slate-700">Fitness Goal</label>
                <select 
                  disabled={!isEditing}
                  className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200 disabled:bg-slate-50"
                  value={formData.goal}
                  onChange={e => setFormData({...formData, goal: e.target.value})}
                >
                  <option>Healthy Living</option>
                  <option>Weight Loss</option>
                  <option>Muscle Gain</option>
                </select>
              </div>
              {isEditing && (
                <div className="md:col-span-2 pt-4">
                  <button 
                    disabled={loading}
                    className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl shadow-lg"
                  >
                    {loading ? <Loader2 className="animate-spin mx-auto" /> : 'Save Changes'}
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 text-center">
            <h3 className="text-slate-500 font-bold uppercase text-xs tracking-widest mb-4">Your BMI</h3>
            <div className="text-5xl font-black text-slate-900 mb-2">{bmi}</div>
            <div className={cn("inline-block px-4 py-1 rounded-full text-sm font-bold", category.color)}>
              {category.label}
            </div>
            <div className="mt-8 space-y-2 text-left">
              <div className="flex justify-between text-xs font-bold text-slate-400">
                <span>Underweight</span>
                <span>Normal</span>
                <span>Overweight</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full relative">
                <div 
                  className="absolute top-0 h-full w-2 bg-slate-900 rounded-full -translate-x-1/2 transition-all duration-1000"
                  style={{ left: `${Math.min(Math.max((bmi - 15) / 20 * 100, 0), 100)}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="bg-emerald-900 text-white p-8 rounded-3xl shadow-lg">
            <h3 className="text-xl font-bold mb-4">Health Insight</h3>
            <p className="text-emerald-100 text-sm leading-relaxed">
              Based on your BMI of {bmi}, you are in the <strong>{category.label.toLowerCase()}</strong> range. 
              {bmi < 25 ? " Keep up the great work with your balanced diet and regular activity!" : " Consider focusing on nutrient-dense meals and consistent cardio to reach your target range."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- LAYOUT ---

const Layout = () => {
  return (
    <div className="min-h-screen bg-slate-50 lg:pl-64">
      <Sidebar />
      <main className="p-6 md:p-10">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/meal-planner" element={<MealPlanner />} />
          <Route path="/workout" element={<Workout />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </main>
    </div>
  );
};

// --- APP ---

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/*" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
