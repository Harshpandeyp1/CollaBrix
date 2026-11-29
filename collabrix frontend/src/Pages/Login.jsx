import React, { useEffect, useLayoutEffect, useState } from 'react'
import api from '../Services/api'
import { useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Moon, Sun } from 'lucide-react'

const Login = () => {
  const location = useLocation()
  const isResetRoute = location.pathname.toLowerCase() === '/reset-password'
  const [authMode, setAuthMode] = useState(isResetRoute ? 'reset' : 'login')
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [resetToken, setResetToken] = useState(() => new URLSearchParams(window.location.search).get('token') || '')
  const [showPassword, setShowPassword] = useState(false)
  const [darkMode, setDarkMode] = useState(() =>
    document.documentElement.classList.contains('dark')
  )
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const navigate = useNavigate()
  const isLogin = authMode === 'login'
  const isSignup = authMode === 'signup'
  const isForgotPassword = authMode === 'forgot'
  const isResetPassword = authMode === 'reset'

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', darkMode)
    root.style.colorScheme = darkMode ? 'dark' : 'light'
    root.style.backgroundColor = darkMode ? '#000000' : ''
    document.body.style.backgroundColor = darkMode ? '#000000' : ''
    localStorage.setItem('theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  useLayoutEffect(() => {
    if (isResetRoute && new URLSearchParams(location.search).has('token')) {
      window.history.replaceState(window.history.state, '', location.pathname)
    }
  }, [isResetRoute, location.pathname, location.search])

  const changeAuthMode = (mode) => {
    setAuthMode(mode)
    setErrorMessage('')
    setSuccessMessage('')
  }

  const handleSubmit = async (data) => {
    data.preventDefault();
    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters.')
      return
    }
    setErrorMessage('')
    try {
        const response = await api.post("/auth/login", {
            email,
            password,
        });
        const token = response.data.token;
        localStorage.setItem("token", token);
        console.log("Login successful");
        navigate('/mainpage');
    } catch (error) {
        const serverMessage = error?.response?.data?.message || error?.response?.data || error?.message || 'Unknown server error';
        setErrorMessage(serverMessage);
        console.error("Error submitting form:", {
          status: error?.response?.status,
          data: error?.response?.data,
          message: error?.message,
        });
    }
  };

  const handleForgotPassword = async (data) => {
    data.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    try {
      const response = await api.post('/auth/forgot-password', { email })
      setSuccessMessage(response.data.message || 'If an account exists for that email, we have sent a reset link.')
    } catch (error) {
      setErrorMessage(error?.response?.data?.message || error?.message || 'Unable to send a password reset email. Please try again.')
    }
  }

  const handleResetPassword = async (data) => {
    data.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    if (!resetToken) {
      setErrorMessage('This password reset link is invalid or has expired. Request a new reset link.')
      return
    }
    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.')
      return
    }
    try {
      const response = await api.post('/auth/reset-password', {
        token: resetToken,
        newPassword: password,
      })
      setSuccessMessage(response.data.message || 'Your password has been updated. You can now log in.')
      setPassword('')
      setConfirmPassword('')
      setResetToken('')
      navigate('/login', { replace: true })
      setAuthMode('login')
    } catch (error) {
      setErrorMessage(error?.response?.data?.message || error?.message || 'Unable to reset your password. Request a new reset link.')
    }
  }

  const handleSignup = async (data) => {
    data.preventDefault();
    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters.')
      return
    }
    setErrorMessage('')
    try {
        const response = await api.post("/auth/register", {
            username,
            email,
            password,
        });
        const token = response.data.token;
        localStorage.setItem("token", token);
        navigate('/mainpage');
        console.log("Signup successful");
    } catch (error) {
        const serverMessage = error?.response?.data?.message || error?.response?.data || error?.message || 'Unknown server error';
        setErrorMessage(serverMessage);
        console.error("Error submitting form:", {
          status: error?.response?.status,
          data: error?.response?.data,
          message: error?.message,
        });
    }
  };

  return (
    <div className="light-mode-page relative min-h-screen items-center justify-center flex overflow-hidden bg-[#FDFBD4] p-4">
      <button
        type="button"
        onClick={() => setDarkMode((mode) => !mode)}
        className="fixed right-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-lg border border-slate-200 bg-white/80 text-slate-700 shadow-sm transition-colors hover:bg-white dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {darkMode ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      {/* ===== Background design (decorative only) ===== */}
      <style>{`
        @keyframes loginFloat {
          0%, 100% { transform: translateY(0) rotate(var(--r, 0deg)); }
          50%      { transform: translateY(-18px) rotate(var(--r, 0deg)); }
        }
        .login-float { animation: loginFloat 9s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .login-float { animation: none; }
        }
      `}</style>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">

        {/* Brick wall pattern, fades out toward the edges */}
        <svg
          className="absolute inset-0 w-full h-full text-indigo-900/10"
          style={{
            maskImage: 'radial-gradient(ellipse at center, black 25%, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 25%, transparent 75%)',
          }}
        >
          <defs>
            <pattern id="brick-pattern" width="80" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M0 0H80 M0 20H80 M0 0V20 M40 0V20 M20 20V40 M60 20V40"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#brick-pattern)" />
        </svg>

        {/* Soft color glows */}
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-indigo-400/30 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-teal-400/30 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[28rem] h-[28rem] rounded-full bg-white/40 blur-3xl" />

        {/* Floating bricks */}
        <div
          className="login-float absolute top-[12%] left-[8%] w-24 h-12 rounded-lg border border-indigo-500/30 bg-linear-to-br from-indigo-500/25 to-teal-500/25 backdrop-blur-sm"
          style={{ '--r': '-12deg', animationDelay: '0s' }}
        />
        <div
          className="login-float absolute top-[22%] right-[10%] w-16 h-8 rounded-md border border-teal-500/30 bg-linear-to-br from-teal-500/25 to-indigo-500/25 backdrop-blur-sm"
          style={{ '--r': '10deg', animationDelay: '1.5s' }}
        />
        <div
          className="login-float absolute bottom-[18%] left-[12%] w-20 h-10 rounded-lg border border-teal-500/30 bg-linear-to-br from-teal-500/25 to-indigo-500/25 backdrop-blur-sm"
          style={{ '--r': '8deg', animationDelay: '3s' }}
        />
        <div
          className="login-float absolute bottom-[10%] right-[14%] w-28 h-14 rounded-xl border border-indigo-500/30 bg-linear-to-br from-indigo-500/25 to-teal-500/25 backdrop-blur-sm"
          style={{ '--r': '-8deg', animationDelay: '4.5s' }}
        />
        <div
          className="login-float absolute top-[55%] left-[3%] w-12 h-6 rounded-md border border-indigo-500/30 bg-indigo-500/20 backdrop-blur-sm"
          style={{ '--r': '14deg', animationDelay: '2s' }}
        />
        <div
          className="login-float absolute top-[8%] right-[38%] w-14 h-7 rounded-md border border-teal-500/30 bg-teal-500/20 backdrop-blur-sm"
          style={{ '--r': '-6deg', animationDelay: '5.5s' }}
        />
      </div>
      {/* ===== End background design ===== */}

      {/* Form Container */}
      <form 
        onSubmit={isLogin ? handleSubmit : isSignup ? handleSignup : isForgotPassword ? handleForgotPassword : handleResetPassword}
        className="relative z-10 w-full max-w-md bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-slate-200 flex flex-col gap-6 animate-[fadeIn_0.4s_ease-out]"
      >
        {/* Logo / Brand mark */}
        <div className="flex justify-center mb-1">
          <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-indigo-500 to-teal-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <span className="text-white font-black text-xl">C</span>
          </div>
        </div>

        <div className="text-center mb-1">
          <h2 className="text-3xl font-black tracking-tight text-slate-900">
            {isLogin ? 'Welcome Back' : isSignup ? (
              <span>Create <span className="bg-linear-to-r from-indigo-400 to-teal-400 bg-clip-text text-transparent">Account</span></span>
            ) : isForgotPassword ? 'Forgot Password?' : 'Reset Your Password'}
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            {isLogin
              ? 'Please enter your details to sign in'
              : isSignup
                ? 'Fill in the details to get started'
                : isForgotPassword
                  ? 'Enter your email and we will send a password reset link if an account exists.'
                  : 'Choose a new password for your account.'}
          </p>
        </div>

        {/* Email Field */}
        {!isResetPassword && <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 ml-1">Email Address</label>
          <div className="relative group">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <input 
              type="email" 
              placeholder="you@example.com" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-300 rounded-xl outline-none text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all text-sm"
              required
            />
          </div>
        </div>}

        {/* Username Field - Only shows up if registering */}
        {isSignup && (
          <div className="flex flex-col gap-1.5 animate-[fadeIn_0.3s_ease-out]">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 ml-1">Username</label>
            <div className="relative group">
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <input 
                type="text"
                placeholder="Enter your username" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-300 rounded-xl outline-none text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all text-sm"
                required={!isLogin}
              />
            </div>
          </div>
        )}

        {/* Password Field */}
        {!isForgotPassword && <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 ml-1">
            {isResetPassword ? 'New Password' : 'Password'}
          </label>
          <div className="relative group">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <input 
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              title="Password must be at least 8 characters."
              className="w-full pl-11 pr-12 py-3.5 bg-white border border-slate-300 rounded-xl outline-none text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all text-sm"
              required={!isForgotPassword}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 transition-colors hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>
          <p className="ml-1 text-xs text-slate-500">Password must be at least 8 characters.</p>
        </div>}

        {isResetPassword && (
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 ml-1">Confirm New Password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Re-enter your new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              required
              className="w-full px-4 py-3.5 bg-white border border-slate-300 rounded-xl outline-none text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all text-sm"
            />
          </div>
        )}

        {/* Submit Button */}
        <button 
          type="submit"
          className="w-full bg-linear-to-r from-indigo-500 to-teal-600 hover:from-indigo-400 hover:to-purple-500 text-white font-bold py-3.5 rounded-xl mt-2 shadow-lg shadow-indigo-500/20 transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/30 active:translate-y-0 active:scale-[0.98] text-sm tracking-wide"
        >
          {isLogin ? 'Login to collaBRIX' : isSignup ? 'Register Account' : isForgotPassword ? 'Send Reset Link' : 'Update Password'}
        </button>

        {errorMessage && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">
            {errorMessage}
          </div>
        )}
        {successMessage && (
          <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 px-4 py-3 text-sm">
            {successMessage}
          </div>
        )}

        {isLogin && (
          <button
            type="button"
            onClick={() => changeAuthMode('forgot')}
            className="-mt-3 self-end text-xs font-semibold text-indigo-600 underline-offset-4 hover:text-indigo-700 hover:underline"
          >
            Forgot password?
          </button>
        )}

        {(isForgotPassword || isResetPassword) && (
          <button
            type="button"
            onClick={() => {
              if (isResetPassword) navigate('/login', { replace: true })
              changeAuthMode('login')
            }}
            className="text-xs text-center font-semibold text-indigo-600 underline-offset-4 hover:text-indigo-700 hover:underline"
          >
            Back to login
          </button>
        )}

        {/* Divider */}
        {!isForgotPassword && !isResetPassword && <div className="flex items-center gap-3 my-1">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-[11px] text-slate-500 uppercase tracking-wider">or</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>}

        {/* Dynamic Toggle Link */}
        {!isForgotPassword && !isResetPassword && (
          <p className="text-xs text-center text-slate-600 tracking-wide">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              type="button"
              className="text-indigo-600 font-bold hover:text-indigo-700 transition-colors underline decoration-indigo-500/30 underline-offset-4"
              onClick={() => changeAuthMode(isLogin ? 'signup' : 'login')}
            >
              {isLogin ? 'Sign up' : 'Log in'}
            </button>
          </p>
        )}
      </form>
    </div>
  )
}

export default Login