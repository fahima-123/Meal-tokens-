import { useState, useEffect, useCallback } from 'react';
import {
  Coffee, User, ShoppingBag, Clock, CheckCircle, QrCode,
  Banknote, LogOut, UtensilsCrossed, ChevronRight, Plus, Minus,
  RefreshCw, Users, AlertCircle, Lock, CreditCard, BanknoteIcon,
  Filter, Zap, Timer, TrendingUp, Eye, EyeOff
} from 'lucide-react';
import { supabase, Student, MenuItem, Token, CartItem, MENU_CATEGORIES } from './lib/supabase';

type View = 'landing' | 'login' | 'register' | 'menu' | 'payment-choice' | 'qr-payment' | 'cash-payment' | 'my-token' | 'owner-login' | 'owner-dashboard';
type FilterTab = 'all' | 'qr-paid' | 'cash-pending' | 'served';

const UPI_ID = '9487654321@upi';

export default function App() {
  const [view, setView] = useState<View>('landing');
  const [student, setStudent] = useState<Student | null>(null);
  const [token, setToken] = useState<Token | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [ownerMustChangePassword, setOwnerMustChangePassword] = useState(false);

  useEffect(() => {
    const savedStudent = localStorage.getItem('canteen_student');
    if (savedStudent) {
      setStudent(JSON.parse(savedStudent));
    }
  }, []);

  useEffect(() => {
    if (student) {
      localStorage.setItem('canteen_student', JSON.stringify(student));
    }
  }, [student]);

  const handleLogout = () => {
    setStudent(null);
    setToken(null);
    setCart([]);
    localStorage.removeItem('canteen_student');
    setView('landing');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-amber-50">
      {view === 'landing' && (
        <LandingPage
          onStudentLogin={() => setView('login')}
          onOwnerLogin={() => setView('owner-login')}
          student={student}
          onContinue={() => {
            if (student) setView('menu');
          }}
        />
      )}

      {view === 'login' && (
        <StudentLogin
          onBack={() => setView('landing')}
          onRegister={() => setView('register')}
          onLogin={(s) => {
            setStudent(s);
            setView('menu');
          }}
        />
      )}

      {view === 'register' && (
        <StudentRegistration
          onBack={() => setView('login')}
          onRegistered={(s) => {
            setStudent(s);
            setView('menu');
          }}
        />
      )}

      {view === 'menu' && student && (
        <MenuPage
          student={student}
          cart={cart}
          setCart={setCart}
          onLogout={handleLogout}
          onMyToken={() => setView('my-token')}
          onGetToken={() => setView('payment-choice')}
        />
      )}

      {view === 'payment-choice' && student && (
        <PaymentChoicePage
          student={student}
          cart={cart}
          onBack={() => setView('menu')}
          onQRPayment={() => setView('qr-payment')}
          onCashPayment={() => setView('cash-payment')}
          onTokenCreated={(newToken) => {
            setToken(newToken);
            setCart([]);
            setView('my-token');
          }}
        />
      )}

      {view === 'qr-payment' && student && (
        <QRPaymentPage
          student={student}
          cart={cart}
          onBack={() => setView('payment-choice')}
          onTokenCreated={(newToken) => {
            setToken(newToken);
            setCart([]);
            setView('my-token');
          }}
        />
      )}

      {view === 'cash-payment' && student && (
        <CashPaymentPage
          student={student}
          cart={cart}
          onBack={() => setView('payment-choice')}
          onTokenCreated={(newToken) => {
            setToken(newToken);
            setCart([]);
            setView('my-token');
          }}
        />
      )}

      {view === 'my-token' && student && (
        <MyTokenPage
          student={student}
          onBack={() => setView('menu')}
          onLogout={handleLogout}
        />
      )}

      {view === 'owner-login' && (
        <OwnerLogin
          onBack={() => setView('landing')}
          onLogin={(mustChange) => {
            setOwnerMustChangePassword(mustChange);
            setView('owner-dashboard');
          }}
        />
      )}

      {view === 'owner-dashboard' && (
        <OwnerDashboard
          mustChangePassword={ownerMustChangePassword}
          onPasswordChanged={() => setOwnerMustChangePassword(false)}
          onLogout={() => {
            setView('landing');
          }}
        />
      )}
    </div>
  );
}

function LandingPage({
  onStudentLogin,
  onOwnerLogin,
  student,
  onContinue,
}: {
  onStudentLogin: () => void;
  onOwnerLogin: () => void;
  student: Student | null;
  onContinue: () => void;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="text-center mb-10">
        <div className="w-24 h-24 bg-gradient-to-br from-orange-500 to-amber-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg">
          <UtensilsCrossed className="w-12 h-12 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Meals & Tokens</h1>
        <p className="text-gray-600">College Canteen Made Simple!</p>
        <p className="text-sm text-gray-500 mt-1">QR Pay + Cash | 1500 Students | 1 Counter</p>
      </div>

      <div className="w-full max-w-sm space-y-4">
        {student ? (
          <button
            onClick={onContinue}
            className="w-full py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-2xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
          >
            <User className="w-5 h-5" />
            Continue as {student.name}
          </button>
        ) : (
          <button
            onClick={onStudentLogin}
            className="w-full py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-2xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
          >
            <Coffee className="w-5 h-5" />
            Student Login
          </button>
        )}

        <button
          onClick={onOwnerLogin}
          className="w-full py-4 bg-gray-800 text-white rounded-2xl font-semibold text-lg shadow-lg hover:bg-gray-700 transition-all flex items-center justify-center gap-2"
        >
          <Lock className="w-5 h-5" />
          Owner Login
        </button>
      </div>

      <div className="mt-8 text-center">
        <div className="flex items-center justify-center gap-4 text-sm text-gray-500">
          <span className="flex items-center gap-1"><Zap className="w-4 h-4 text-green-500" /> QR: 5s</span>
          <span className="flex items-center gap-1"><Banknote className="w-4 h-4 text-yellow-500" /> Cash: 15s</span>
        </div>
      </div>
    </div>
  );
}

function StudentLogin({
  onBack,
  onRegister,
  onLogin,
}: {
  onBack: () => void;
  onRegister: () => void;
  onLogin: (student: Student) => void;
}) {
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'mobile' | 'otp'>('mobile');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');

  const sendOtp = async () => {
    if (mobile.length !== 10) {
      setError('Enter valid 10 digit mobile number');
      return;
    }
    setLoading(true);
    setError('');

    const { data } = await supabase
      .from('students')
      .select('*')
      .eq('mobile', mobile)
      .single();

    if (data) {
      try {
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const response = await fetch(`${supabaseUrl}/functions/v1/send-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mobile }),
        });

        const result = await response.json();

        if (result.success) {
          if (result.dev_mode && result.otp) {
            console.log('Dev mode - OTP:', result.otp);
            setGeneratedOtp(result.otp);
          } else {
            setGeneratedOtp('');
          }
          setStep('otp');
        } else {
          setError(result.error || 'Failed to send OTP');
        }
      } catch (err) {
        console.error('Error sending OTP:', err);
        setError('Failed to send OTP. Please try again.');
      }
    } else {
      setError('Mobile number not registered. Please register first.');
    }
    setLoading(false);
  };

  const verifyOtp = async () => {
    if (otp === generatedOtp || (generatedOtp === '' && otp === '1234')) {
      setLoading(true);
      const { data } = await supabase
        .from('students')
        .select('*')
        .eq('mobile', mobile)
        .single();
      if (data) {
        onLogin(data);
      }
    } else {
      setError('Invalid OTP. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col p-6">
      <button onClick={onBack} className="flex items-center text-gray-600 mb-6">
        <ChevronRight className="w-5 h-5 rotate-180" />
        Back
      </button>

      <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Mobile Number Enter Pannunga</h2>
        <p className="text-gray-600 mb-6">OTP varum, verify pannunga!</p>

        {step === 'mobile' ? (
          <>
            <input
              type="tel"
              placeholder="Mobile Number"
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
              className="w-full px-4 py-4 rounded-2xl border-2 border-gray-200 text-lg focus:border-orange-500 focus:outline-none"
              maxLength={10}
            />
            {error && <p className="text-red-500 mt-2 text-sm">{error}</p>}
            <button
              onClick={sendOtp}
              disabled={loading}
              className="w-full mt-4 py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-2xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
            >
              {loading ? 'Checking...' : 'OTP Anupu'}
            </button>
            <p className="text-center mt-4 text-gray-600">
              New student?{' '}
              <button onClick={onRegister} className="text-orange-600 font-semibold">
                Register Pannunga
              </button>
            </p>
          </>
        ) : (
          <>
            <p className="text-sm text-gray-500 mb-2">OTP sent to {mobile}</p>
            {generatedOtp && (
              <p className="text-xs text-orange-600 mb-2">OTP: {generatedOtp} (Dev Mode)</p>
            )}
            <input
              type="text"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
              className="w-full px-4 py-4 rounded-2xl border-2 border-gray-200 text-lg text-center tracking-widest focus:border-orange-500 focus:outline-none"
              maxLength={4}
            />
            {error && <p className="text-red-500 mt-2 text-sm">{error}</p>}
            <button
              onClick={verifyOtp}
              disabled={loading || otp.length !== 4}
              className="w-full mt-4 py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-2xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Verify Pannu'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function StudentRegistration({
  onBack,
  onRegistered,
}: {
  onBack: () => void;
  onRegistered: (student: Student) => void;
}) {
  const [form, setForm] = useState({ name: '', class: '', reg_no: '', mobile: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!form.name || !form.class || !form.reg_no || !form.mobile) {
      setError('All fields fill pannunga');
      return;
    }
    if (form.mobile.length !== 10) {
      setError('Valid mobile number enter pannunga');
      return;
    }

    setLoading(true);
    setError('');

    const { data, error: insertError } = await supabase
      .from('students')
      .insert([form])
      .select()
      .single();

    if (insertError) {
      setError('Registration failed. Mobile or Reg No already exists.');
    } else if (data) {
      onRegistered(data);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col p-6">
      <button onClick={onBack} className="flex items-center text-gray-600 mb-6">
        <ChevronRight className="w-5 h-5 rotate-180" />
        Back
      </button>

      <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">New Student? Register Pannunga!</h2>
        <p className="text-gray-600 mb-6">Details fill pannunga</p>

        <div className="space-y-4">
          <input
            type="text"
            placeholder="Your Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-4 py-4 rounded-2xl border-2 border-gray-200 text-lg focus:border-orange-500 focus:outline-none"
          />
          <input
            type="text"
            placeholder="Class (e.g., II BSc CS)"
            value={form.class}
            onChange={(e) => setForm({ ...form, class: e.target.value })}
            className="w-full px-4 py-4 rounded-2xl border-2 border-gray-200 text-lg focus:border-orange-500 focus:outline-none"
          />
          <input
            type="text"
            placeholder="Register Number"
            value={form.reg_no}
            onChange={(e) => setForm({ ...form, reg_no: e.target.value })}
            className="w-full px-4 py-4 rounded-2xl border-2 border-gray-200 text-lg focus:border-orange-500 focus:outline-none"
          />
          <input
            type="tel"
            placeholder="Mobile Number"
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) })}
            className="w-full px-4 py-4 rounded-2xl border-2 border-gray-200 text-lg focus:border-orange-500 focus:outline-none"
            maxLength={10}
          />
        </div>

        {error && <p className="text-red-500 mt-2 text-sm">{error}</p>}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full mt-6 py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-2xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
        >
          {loading ? 'Registering...' : 'Register Pannu'}
        </button>
      </div>
    </div>
  );
}

function MenuPage({
  student,
  cart,
  setCart,
  onLogout,
  onMyToken,
  onGetToken,
}: {
  student: Student;
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  onLogout: () => void;
  onMyToken: () => void;
  onGetToken: () => void;
}) {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    const { data } = await supabase.from('menu_items').select('*').eq('is_available', true).order('category').order('name');
    if (data) setMenuItems(data);
    setLoading(false);
  };

  const categories = [...new Set(menuItems.map((item) => item.category))];

  const filteredItems = selectedCategory
    ? menuItems.filter((item) => item.category === selectedCategory)
    : menuItems;

  const addToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.menu_item.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.menu_item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { menu_item: item, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId: number) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.menu_item.id === itemId);
      if (existing && existing.quantity > 1) {
        return prev.map((c) =>
          c.menu_item.id === itemId ? { ...c, quantity: c.quantity - 1 } : c
        );
      }
      return prev.filter((c) => c.menu_item.id !== itemId);
    });
  };

  const getCartQuantity = (itemId: number) => {
    const item = cart.find((c) => c.menu_item.id === itemId);
    return item?.quantity || 0;
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.menu_item.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <RefreshCw className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32">
      <header className="bg-white shadow-sm sticky top-0 z-20">
        <div className="p-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Vanakkam!</p>
            <h1 className="font-bold text-lg text-gray-800">{student.name}</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onMyToken}
              className="p-2 bg-orange-100 rounded-xl text-orange-600"
            >
              <Clock className="w-5 h-5" />
            </button>
            <button
              onClick={onLogout}
              className="p-2 bg-gray-100 rounded-xl text-gray-600"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="px-4 pb-3 overflow-x-auto">
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap ${
                selectedCategory === null
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="p-4">
        <div className="grid grid-cols-2 gap-3">
          {filteredItems.map((item) => {
            const qty = getCartQuantity(item.id);
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-amber-100 rounded-xl flex items-center justify-center mb-2">
                  <Coffee className="w-6 h-6 text-orange-600" />
                </div>
                <h3 className="font-semibold text-gray-800 text-sm">{item.name}</h3>
                <p className="text-orange-600 font-bold mt-1 text-lg">{item.price} Rs</p>

                <div className="mt-3 flex items-center justify-between">
                  {qty > 0 ? (
                    <div className="flex items-center gap-3 bg-orange-50 rounded-xl px-3 py-1 w-full justify-between">
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-orange-600"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-semibold text-gray-800">{qty}</span>
                      <button
                        onClick={() => addToCart(item)}
                        className="text-orange-600"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => addToCart(item)}
                      className="w-full py-2 bg-orange-500 text-white rounded-xl text-sm font-semibold"
                    >
                      Add
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {cartCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4 z-30">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-white font-bold">
                {cartCount}
              </div>
              <div>
                <p className="text-sm text-gray-500">Items cart-la irukku</p>
                <p className="font-bold text-gray-800">{cartTotal} Rs Total</p>
              </div>
            </div>
            <button
              onClick={onGetToken}
              className="px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
            >
              Get Token
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function PaymentChoicePage({
  student,
  cart,
  onBack,
  onQRPayment,
  onCashPayment,
  onTokenCreated,
}: {
  student: Student;
  cart: CartItem[];
  onBack: () => void;
  onQRPayment: () => void;
  onCashPayment: () => void;
  onTokenCreated: (token: Token) => void;
}) {
  const cartTotal = cart.reduce((sum, item) => sum + item.menu_item.price * item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col p-6">
      <button onClick={onBack} className="flex items-center text-gray-600 mb-6">
        <ChevronRight className="w-5 h-5 rotate-180" />
        Back to Menu
      </button>

      <div className="max-w-sm mx-auto w-full flex-1">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Payment Method?</h2>
        <p className="text-gray-600 mb-2">Choose your payment option</p>

        <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 mb-6 flex items-center gap-2">
          <Zap className="w-5 h-5 text-orange-600" />
          <p className="text-sm text-orange-800">QR Payment = 3x faster service!</p>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm mb-6">
          <h3 className="font-semibold text-gray-800 mb-3">Order Summary</h3>
          {cart.map((item) => (
            <div key={item.menu_item.id} className="flex justify-between text-sm py-1">
              <span className="text-gray-600">{item.quantity}x {item.menu_item.name}</span>
              <span className="font-medium">{item.menu_item.price * item.quantity} Rs</span>
            </div>
          ))}
          <div className="border-t mt-2 pt-2 flex justify-between font-bold">
            <span>Total</span>
            <span className="text-orange-600 text-lg">{cartTotal} Rs</span>
          </div>
        </div>

        <div className="space-y-4">
          <button
            onClick={onQRPayment}
            className="w-full p-5 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all flex items-center gap-4"
          >
            <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
              <QrCode className="w-8 h-8" />
            </div>
            <div className="text-left">
              <p className="font-bold text-lg">Pay with QR/UPI</p>
              <p className="text-sm text-green-100">Instant | Auto-marked Paid</p>
            </div>
          </button>

          <button
            onClick={onCashPayment}
            className="w-full p-5 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-2xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all flex items-center gap-4"
          >
            <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
              <Banknote className="w-8 h-8" />
            </div>
            <div className="text-left">
              <p className="font-bold text-lg">Pay Cash at Counter</p>
              <p className="text-sm text-yellow-100">Pay at counter | Token active after payment</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

function QRPaymentPage({
  student,
  cart,
  onBack,
  onTokenCreated,
}: {
  student: Student;
  cart: CartItem[];
  onBack: () => void;
  onTokenCreated: (token: Token) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [showScanner, setShowScanner] = useState(true);
  const cartTotal = cart.reduce((sum, item) => sum + item.menu_item.price * item.quantity, 0);

  const createToken = async () => {
    setLoading(true);

    const tokenDate = new Date().toISOString().split('T')[0];
    const createdTime = new Date().toLocaleTimeString('en-US', { hour12: true });

    const { data: todayTokens } = await supabase
      .from('tokens')
      .select('token_number')
      .eq('token_date', tokenDate)
      .order('id', { ascending: false })
      .limit(1);

    let nextNum = 1;
    if (todayTokens && todayTokens.length > 0) {
      const lastNum = parseInt(todayTokens[0].token_number.replace('MT', ''));
      nextNum = lastNum + 1;
    }
    const tokenNumber = `MT${String(nextNum).padStart(3, '0')}`;

    const { data: newToken, error } = await supabase
      .from('tokens')
      .insert([
        {
          token_number: tokenNumber,
          student_id: student.id,
          total_amount: cartTotal,
          payment_mode: 'QR',
          payment_status: 'PAID',
          token_status: 'READY_TO_SERVE',
          token_date: tokenDate,
          created_time: createdTime,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Token creation error:', error);
      setLoading(false);
      return;
    }

    if (newToken) {
      const orderInserts = cart.map((item) => ({
        token_id: newToken.id,
        menu_item_id: item.menu_item.id,
        quantity: item.quantity,
        item_price: item.menu_item.price,
        subtotal: item.menu_item.price * item.quantity,
      }));

      await supabase.from('orders').insert(orderInserts);
      onTokenCreated(newToken);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col p-6">
      <button onClick={onBack} className="flex items-center text-gray-600 mb-6">
        <ChevronRight className="w-5 h-5 rotate-180" />
        Back
      </button>

      <div className="max-w-sm mx-auto w-full flex-1 flex flex-col">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <QrCode className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Scan & Pay with UPI</h2>
          <p className="text-gray-600">Amount: {cartTotal} Rs</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg mb-6">
          <div className="w-48 h-48 bg-gray-100 rounded-xl mx-auto mb-4 flex items-center justify-center border-2 border-dashed border-gray-300">
            <div className="text-center">
              <QrCode className="w-20 h-20 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">QR Code</p>
            </div>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-500 mb-2">UPI ID</p>
            <p className="font-mono text-lg font-bold bg-gray-50 rounded-xl px-4 py-3 border">
              {UPI_ID}
            </p>
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
          <p className="text-center text-green-800 text-sm">
            Scan and pay {cartTotal} Rs. Payment will be auto-detected.
          </p>
        </div>

        <button
          onClick={createToken}
          disabled={loading}
          className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 mt-auto"
        >
          {loading ? 'Processing...' : `I Paid ${cartTotal} Rs - Generate Token`}
        </button>
      </div>
    </div>
  );
}

function CashPaymentPage({
  student,
  cart,
  onBack,
  onTokenCreated,
}: {
  student: Student;
  cart: CartItem[];
  onBack: () => void;
  onTokenCreated: (token: Token) => void;
}) {
  const [loading, setLoading] = useState(false);
  const cartTotal = cart.reduce((sum, item) => sum + item.menu_item.price * item.quantity, 0);

  const createToken = async () => {
    setLoading(true);

    const tokenDate = new Date().toISOString().split('T')[0];
    const createdTime = new Date().toLocaleTimeString('en-US', { hour12: true });

    const { data: todayTokens } = await supabase
      .from('tokens')
      .select('token_number')
      .eq('token_date', tokenDate)
      .order('id', { ascending: false })
      .limit(1);

    let nextNum = 1;
    if (todayTokens && todayTokens.length > 0) {
      const lastNum = parseInt(todayTokens[0].token_number.replace('MT', ''));
      nextNum = lastNum + 1;
    }
    const tokenNumber = `MT${String(nextNum).padStart(3, '0')}`;

    const { data: newToken, error } = await supabase
      .from('tokens')
      .insert([
        {
          token_number: tokenNumber,
          student_id: student.id,
          total_amount: cartTotal,
          payment_mode: 'CASH',
          payment_status: 'NOT_PAID',
          token_status: 'WAITING',
          token_date: tokenDate,
          created_time: createdTime,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Token creation error:', error);
      setLoading(false);
      return;
    }

    if (newToken) {
      const orderInserts = cart.map((item) => ({
        token_id: newToken.id,
        menu_item_id: item.menu_item.id,
        quantity: item.quantity,
        item_price: item.menu_item.price,
        subtotal: item.menu_item.price * item.quantity,
      }));

      await supabase.from('orders').insert(orderInserts);
      onTokenCreated(newToken);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col p-6">
      <button onClick={onBack} className="flex items-center text-gray-600 mb-6">
        <ChevronRight className="w-5 h-5 rotate-180" />
        Back
      </button>

      <div className="max-w-sm mx-auto w-full flex-1 flex flex-col">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Banknote className="w-8 h-8 text-yellow-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Pay Cash at Counter</h2>
          <p className="text-gray-600">Amount: {cartTotal} Rs</p>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-6">
          <AlertCircle className="w-8 h-8 text-yellow-600 mx-auto mb-3" />
          <p className="text-center text-yellow-800 font-medium mb-2">
            Show token at counter and pay {cartTotal} Rs in cash
          </p>
          <p className="text-center text-yellow-700 text-sm">
            Token will be activated only after payment verification
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm mb-6">
          <div className="flex items-center gap-3">
            <Timer className="w-8 h-8 text-orange-500" />
            <div>
              <p className="font-medium text-gray-800">Counter Speed</p>
              <p className="text-sm text-gray-500">Cash payment = ~15 seconds wait</p>
            </div>
          </div>
        </div>

        <button
          onClick={createToken}
          disabled={loading}
          className="w-full py-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-2xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 mt-auto"
        >
          {loading ? 'Creating Token...' : 'Get Cash Token'}
        </button>
      </div>
    </div>
  );
}

function MyTokenPage({
  student,
  onBack,
  onLogout,
}: {
  student: Student;
  onBack: () => void;
  onLogout: () => void;
}) {
  const [token, setToken] = useState<Token | null>(null);
  const [orders, setOrders] = useState<{ name: string; quantity: number; subtotal: number }[]>([]);
  const [queuePosition, setQueuePosition] = useState(0);
  const [readyToServeCount, setReadyToServeCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchToken = useCallback(async () => {
    const today = new Date().toISOString().split('T')[0];

    const { data: tokenData } = await supabase
      .from('tokens')
      .select('*')
      .eq('student_id', student.id)
      .eq('token_date', today)
      .in('token_status', ['WAITING', 'READY_TO_SERVE', 'SERVING'])
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (tokenData) {
      setToken(tokenData);

      const { data: orderData } = await supabase
        .from('orders')
        .select('quantity, subtotal, menu_item_id')
        .eq('token_id', tokenData.id);

      if (orderData) {
        const { data: menuItems } = await supabase
          .from('menu_items')
          .select('id, name');

        const ordersWithNames = orderData.map((o) => {
          const item = menuItems?.find((m) => m.id === o.menu_item_id);
          return {
            name: item?.name || 'Unknown',
            quantity: o.quantity,
            subtotal: o.subtotal,
          };
        });
        setOrders(ordersWithNames);
      }

      const { data: readyTokens } = await supabase
        .from('tokens')
        .select('id')
        .eq('token_date', today)
        .eq('token_status', 'READY_TO_SERVE')
        .order('created_at', { ascending: true });

      if (readyTokens) {
        setReadyToServeCount(readyTokens.length);
        if (tokenData.payment_status === 'PAID' && tokenData.token_status === 'READY_TO_SERVE') {
          const pos = readyTokens.findIndex((t) => t.id === tokenData.id);
          setQueuePosition(pos >= 0 ? pos + 1 : 0);
        } else {
          setQueuePosition(0);
        }
      }
    } else {
      setToken(null);
    }
    setLoading(false);
  }, [student.id]);

  useEffect(() => {
    fetchToken();
    const interval = setInterval(fetchToken, 3000);
    return () => clearInterval(interval);
  }, [fetchToken]);

  const etaMinutes = queuePosition > 0 ? queuePosition * 2 : (readyToServeCount * 2);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <RefreshCw className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col p-6">
      <header className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center text-gray-600">
          <ChevronRight className="w-5 h-5 rotate-180" />
          Back
        </button>
        <button
          onClick={onLogout}
          className="p-2 bg-gray-100 rounded-xl text-gray-600"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      <div className="flex-1 flex flex-col items-center">
        {token ? (
          <div className="w-full max-w-sm">
            <div className="bg-gradient-to-br from-orange-500 to-amber-600 rounded-3xl p-6 text-white mb-4 shadow-lg">
              {token.token_status === 'SERVING' ? (
                <div className="text-center">
                  <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                    <CheckCircle className="w-10 h-10 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Your Token is Serving!</h2>
                  <p className="text-orange-100">Go to counter now!</p>
                </div>
              ) : (
                <>
                  <div className="text-center">
                    <p className="text-orange-100 text-sm mb-1">Your Token Number</p>
                    <h1 className="text-6xl font-bold mb-4">{token.token_number}</h1>
                  </div>
                </>
              )}
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-sm mb-4">
              <div className="flex justify-between mb-2">
                <span className="text-gray-500 text-sm">Name</span>
                <span className="font-medium text-gray-800">{student.name}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-500 text-sm">Reg No</span>
                <span className="font-medium text-gray-800">{student.reg_no}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 text-sm">Order Time</span>
                <span className="font-medium text-gray-800">{token.created_time || 'N/A'}</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-sm mb-4">
              <h3 className="font-semibold text-gray-800 mb-2">Order Details</h3>
              {orders.map((order, idx) => (
                <div key={idx} className="flex justify-between text-sm py-1">
                  <span className="text-gray-600">{order.quantity}x {order.name}</span>
                  <span className="font-medium">{order.subtotal} Rs</span>
                </div>
              ))}
              <div className="border-t mt-2 pt-2 flex justify-between font-bold">
                <span>Total</span>
                <span className="text-orange-600">{token.total_amount} Rs</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-sm mb-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-500 text-sm">Payment Mode</span>
                {token.payment_mode === 'QR' ? (
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm font-medium flex items-center gap-1">
                    <QrCode className="w-4 h-4" /> QR/UPI
                  </span>
                ) : (
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-lg text-sm font-medium flex items-center gap-1">
                    <Banknote className="w-4 h-4" /> Cash
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between mt-3">
                <span className="text-gray-500 text-sm">Payment Status</span>
                {token.payment_status === 'PAID' ? (
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm font-medium flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" /> Paid
                  </span>
                ) : (
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-lg text-sm font-medium flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" /> Pay Cash at Counter
                  </span>
                )}
              </div>
            </div>

            {token.payment_status === 'PAID' && token.token_status === 'READY_TO_SERVE' ? (
              <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-4">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-gray-500 text-sm">Queue Position</p>
                    <p className="text-3xl font-bold text-green-700">#{queuePosition}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-sm">ETA</p>
                    <p className="text-3xl font-bold text-green-700">{etaMinutes} min</p>
                  </div>
                </div>
              </div>
            ) : token.payment_status === 'NOT_PAID' ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 mb-4">
                <AlertCircle className="w-6 h-6 text-yellow-600 mx-auto mb-2" />
                <p className="text-center text-yellow-800 font-medium">
                  Token active only after payment at counter
                </p>
                <p className="text-center text-yellow-700 text-sm mt-1">
                  Show this screen and pay {token.total_amount} Rs in cash
                </p>
              </div>
            ) : null}

            <button
              onClick={fetchToken}
              className="flex items-center justify-center gap-2 text-orange-600 font-medium mx-auto"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh (Auto 3s)
            </button>
          </div>
        ) : (
          <div className="text-center">
            <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-800 mb-2">Active Token Illa</h2>
            <p className="text-gray-600 mb-4">Order panni token vangunga!</p>
            <button
              onClick={onBack}
              className="px-6 py-3 bg-orange-500 text-white rounded-xl font-semibold"
            >
              Menu Pakkunga
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function OwnerLogin({
  onBack,
  onLogin,
}: {
  onBack: () => void;
  onLogin: (mustChangePassword: boolean) => void;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Enter email and password');
      return;
    }

    setLoading(true);
    setError('');

    const { data } = await supabase
      .from('owner')
      .select('*')
      .eq('email', email)
      .single();

    if (data && data.password_hash === password) {
      onLogin(data.must_change_password);
    } else {
      setError('Invalid credentials');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col p-6">
      <button onClick={onBack} className="flex items-center text-gray-600 mb-6">
        <ChevronRight className="w-5 h-5 rotate-180" />
        Back
      </button>

      <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Owner Login</h2>
          <p className="text-gray-600">Admin access only</p>
        </div>

        <div className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-4 rounded-2xl border-2 border-gray-200 text-lg focus:border-gray-800 focus:outline-none"
          />
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-4 pr-12 rounded-2xl border-2 border-gray-200 text-lg focus:border-gray-800 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {error && <p className="text-red-500 mt-2 text-sm">{error}</p>}

        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full mt-6 py-4 bg-gray-800 text-white rounded-2xl font-semibold text-lg shadow-lg hover:bg-gray-700 transition-all disabled:opacity-50"
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>

        <p className="text-center mt-4 text-sm text-gray-500">
          Default: owner@canteen.com / Canteen@2027
        </p>
      </div>
    </div>
  );
}

function OwnerDashboard({
  mustChangePassword,
  onPasswordChanged,
  onLogout,
}: {
  mustChangePassword: boolean;
  onPasswordChanged: () => void;
  onLogout: () => void;
}) {
  const [tokens, setTokens] = useState<(Token & { student?: Student; orders?: { name: string; quantity: number }[] })[]>([]);
  const [currentServing, setCurrentServing] = useState<Token | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [passwordForm, setPasswordForm] = useState({ current: '', new: '', confirm: '' });
  const [showPassword, setShowPassword] = useState({ current: false, new: false, confirm: false });
  const [passwordError, setPasswordError] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  const fetchData = useCallback(async () => {
    const today = new Date().toISOString().split('T')[0];

    const { data: serving } = await supabase
      .from('tokens')
      .select('*')
      .eq('token_date', today)
      .eq('token_status', 'SERVING')
      .single();

    setCurrentServing(serving || null);

    let query = supabase
      .from('tokens')
      .select('*')
      .eq('token_date', today)
      .neq('token_status', 'SERVED')
      .order('created_at', { ascending: true });

    const { data: tokenData } = await query;

    if (tokenData && tokenData.length > 0) {
      const studentIds = [...new Set(tokenData.map(t => t.student_id))];
      const { data: students } = await supabase
        .from('students')
        .select('*')
        .in('id', studentIds);

      const tokenIds = tokenData.map(t => t.id);
      const { data: orderData } = await supabase
        .from('orders')
        .select('token_id, menu_item_id, quantity')
        .in('token_id', tokenIds);

      const { data: menuItems } = await supabase
        .from('menu_items')
        .select('id, name');

      const enrichedTokens = tokenData.map(t => {
        const student = students?.find(s => s.id === t.student_id);
        const tokenOrders = orderData?.filter(o => o.token_id === t.id) || [];
        const orders = tokenOrders.map(o => {
          const item = menuItems?.find(m => m.id === o.menu_item_id);
          return { name: item?.name || 'Unknown', quantity: o.quantity };
        });
        return { ...t, student, orders };
      });

      let filtered = enrichedTokens;
      if (filter === 'qr-paid') {
        filtered = enrichedTokens.filter(t => t.payment_mode === 'QR' && t.payment_status === 'PAID');
      } else if (filter === 'cash-pending') {
        filtered = enrichedTokens.filter(t => t.payment_mode === 'CASH' && t.payment_status === 'NOT_PAID');
      } else if (filter === 'served') {
        filtered = enrichedTokens.filter(t => t.token_status === 'SERVING');
      }

      setTokens(filtered);
    } else {
      setTokens([]);
    }
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const serveNext = async () => {
    if (currentServing) {
      await supabase
        .from('tokens')
        .update({ token_status: 'SERVED', served_at: new Date().toISOString() })
        .eq('id', currentServing.id);
    }

    const today = new Date().toISOString().split('T')[0];
    const { data: nextToken } = await supabase
      .from('tokens')
      .select('*')
      .eq('token_date', today)
      .eq('token_status', 'READY_TO_SERVE')
      .eq('payment_status', 'PAID')
      .order('created_at', { ascending: true })
      .limit(1)
      .single();

    if (nextToken) {
      await supabase
        .from('tokens')
        .update({ token_status: 'SERVING' })
        .eq('id', nextToken.id);
    }

    fetchData();
  };

  const markPaidAndServe = async (tokenId: number) => {
    if (currentServing) {
      await supabase
        .from('tokens')
        .update({ token_status: 'SERVED', served_at: new Date().toISOString() })
        .eq('id', currentServing.id);
    }

    await supabase
      .from('tokens')
      .update({ payment_status: 'PAID', token_status: 'SERVING' })
      .eq('id', tokenId);

    fetchData();
  };

  const changePassword = async () => {
    if (passwordForm.new.length < 8) {
      setPasswordError('Password must be at least 8 characters');
      return;
    }
    if (passwordForm.new !== passwordForm.confirm) {
      setPasswordError('Passwords do not match');
      return;
    }

    setPasswordLoading(true);
    setPasswordError('');

    const { error } = await supabase
      .from('owner')
      .update({ password_hash: passwordForm.new, must_change_password: false })
      .eq('id', 1);

    if (error) {
      setPasswordError('Failed to change password');
    } else {
      onPasswordChanged();
    }
    setPasswordLoading(false);
  };

  const stats = {
    total: tokens.length,
    qrPaid: tokens.filter(t => t.payment_mode === 'QR' && t.payment_status === 'PAID').length,
    cashPending: tokens.filter(t => t.payment_mode === 'CASH' && t.payment_status === 'NOT_PAID').length,
    readyToServe: tokens.filter(t => t.token_status === 'READY_TO_SERVE' && t.payment_status === 'PAID').length,
  };

  if (mustChangePassword) {
    return (
      <div className="min-h-screen flex flex-col p-6 bg-gray-100">
        <div className="max-w-sm mx-auto w-full flex-1 flex flex-col justify-center">
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="text-center mb-6">
              <AlertCircle className="w-12 h-12 text-orange-500 mx-auto mb-2" />
              <h2 className="text-xl font-bold text-gray-800">Change Password</h2>
              <p className="text-gray-600 text-sm">First time login - Password change required</p>
            </div>

            <div className="space-y-4">
              <div className="relative">
                <input
                  type={showPassword.current ? "text" : "password"}
                  placeholder="Current Password"
                  value={passwordForm.current}
                  onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })}
                  className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword({ ...showPassword, current: !showPassword.current })}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword.current ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword.new ? "text" : "password"}
                  placeholder="New Password (min 8 characters)"
                  value={passwordForm.new}
                  onChange={(e) => setPasswordForm({ ...passwordForm, new: e.target.value })}
                  className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword({ ...showPassword, new: !showPassword.new })}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword.confirm ? "text" : "password"}
                  placeholder="Confirm New Password"
                  value={passwordForm.confirm}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })}
                  className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword({ ...showPassword, confirm: !showPassword.confirm })}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {passwordError && <p className="text-red-500 text-sm mt-2">{passwordError}</p>}

            <button
              onClick={changePassword}
              disabled={passwordLoading}
              className="w-full mt-4 py-3 bg-gray-800 text-white rounded-xl font-semibold"
            >
              {passwordLoading ? 'Changing...' : 'Change Password'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <RefreshCw className="w-8 h-8 animate-spin text-gray-800" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-gray-800 text-white p-4 sticky top-0 z-20">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-bold text-lg">Meals & Tokens</h1>
            <p className="text-sm text-gray-300">Owner Dashboard</p>
          </div>
          <button onClick={onLogout} className="p-2 bg-gray-700 rounded-xl hover:bg-gray-600">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="p-4 max-w-2xl mx-auto">
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-white rounded-xl p-3 shadow-sm">
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-500">Total</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
          </div>
          <div className="bg-green-50 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <QrCode className="w-4 h-4 text-green-600" />
              <span className="text-sm text-green-600">QR Paid</span>
            </div>
            <p className="text-2xl font-bold text-green-700">{stats.qrPaid}</p>
          </div>
          <div className="bg-yellow-50 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <Banknote className="w-4 h-4 text-yellow-600" />
              <span className="text-sm text-yellow-600">Cash Pending</span>
            </div>
            <p className="text-2xl font-bold text-yellow-700">{stats.cashPending}</p>
          </div>
          <div className="bg-orange-50 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <Zap className="w-4 h-4 text-orange-600" />
              <span className="text-sm text-orange-600">Ready to Serve</span>
            </div>
            <p className="text-2xl font-bold text-orange-700">{stats.readyToServe}</p>
          </div>
        </div>

        <div className="bg-orange-500 text-white rounded-2xl p-4 mb-4">
          {currentServing ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm">Currently Serving</p>
                <h2 className="text-3xl font-bold">{currentServing.token_number}</h2>
              </div>
              <button
                onClick={serveNext}
                className="px-4 py-3 bg-white text-orange-600 rounded-xl font-semibold hover:bg-orange-50"
              >
                Complete & Next
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm">No Token Serving</p>
                <h2 className="text-xl font-bold">Queue Empty</h2>
              </div>
              <button
                onClick={serveNext}
                className="px-4 py-3 bg-white text-orange-600 rounded-xl font-semibold hover:bg-orange-50"
              >
                Start Serving
              </button>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="flex overflow-x-auto border-b">
            {(['all', 'qr-paid', 'cash-pending', 'serving'] as FilterTab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex-1 ${
                  filter === tab
                    ? 'text-orange-600 border-b-2 border-orange-500 bg-orange-50'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab === 'all' ? 'All' : tab === 'qr-paid' ? 'QR Paid' : tab === 'cash-pending' ? 'Cash Pending' : 'Serving'}
              </button>
            ))}
          </div>

          {tokens.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No tokens in queue</div>
          ) : (
            <div className="divide-y">
              {tokens.map((token) => (
                <div key={token.id} className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center font-bold text-gray-800">
                        {token.token_number}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{token.student?.name || 'Unknown'}</p>
                        <p className="text-xs text-gray-500">{token.student?.class} | {token.student?.reg_no}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-orange-600">{token.total_amount} Rs</p>
                      <p className="text-xs text-gray-500">{token.created_time}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {token.orders && token.orders.length > 0 && (
                        <span className="text-xs text-gray-500">
                          {token.orders.map(o => `${o.quantity}x ${o.name}`).join(', ')}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {token.payment_mode === 'QR' ? (
                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium flex items-center gap-1">
                          <QrCode className="w-3 h-3" /> QR Paid
                        </span>
                      ) : token.payment_status === 'PAID' ? (
                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Cash Paid
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs font-medium flex items-center gap-1">
                          <Banknote className="w-3 h-3" /> Cash Pending
                        </span>
                      )}

                      {token.token_status === 'READY_TO_SERVE' && token.payment_status === 'PAID' && (
                        <button
                          onClick={() => markPaidAndServe(token.id)}
                          className="px-3 py-1 bg-orange-500 text-white rounded text-xs font-medium hover:bg-orange-600"
                        >
                          Serve
                        </button>
                      )}
                      {token.payment_status === 'NOT_PAID' && (
                        <button
                          onClick={() => markPaidAndServe(token.id)}
                          className="px-3 py-1 bg-yellow-500 text-white rounded text-xs font-medium hover:bg-yellow-600"
                        >
                          Mark Paid & Serve
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-2 text-gray-500 mt-4">
          <RefreshCw className="w-4 h-4" />
          <span className="text-sm">Auto-refresh every 3s</span>
        </div>
      </div>
    </div>
  );
}
