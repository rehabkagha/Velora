
import { useState } from "react";

function AccountSection({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!email.trim() || !password.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!isLogin && !fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setIsLoading(true);

    try {
      const endpoint = isLogin
        ? "http://localhost:5188/api/account/login"
        : "http://localhost:5188/api/account/register";

      const requestBody = isLogin
        ? {
            email: email.trim(),
            password: password,
          }
        : {
            fullName: fullName.trim(),
            email: email.trim(),
            password: password,
          };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message ||
          data.title ||
          "Something went wrong. Please try again."
        );
      }

      if (isLogin) {
        if (!data.token) {
          throw new Error("Login succeeded but no token was returned.");
        }

        sessionStorage.setItem("veloraToken", data.token);

        if (data.user) {
          sessionStorage.setItem(
            "veloraUser",
            JSON.stringify(data.user)
          );
        }

        setSuccess("Login successful! Welcome to Velora.");

        // Notify App that login succeeded
        onLoginSuccess?.();

      } else {
        setSuccess("Account created successfully! You can now login.");

        setIsLogin(true);
        setFullName("");
        setPassword("");
      }

    } catch (err) {
      console.error("Account API Error:", err);

      if (
        err instanceof TypeError &&
        err.message.toLowerCase().includes("fetch")
      ) {
        setError(
          "Unable to connect to the server. Make sure the backend is running."
        );
      } else {
        setError(err.message || "Something went wrong.");
      }

    } finally {
      setIsLoading(false);
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setError("");
    setSuccess("");
    setFullName("");
    setEmail("");
    setPassword("");
    setShowPassword(false);
  };

  const inputClass =
    "block w-full h-[52px] px-4 rounded-xl bg-white/[0.10] border border-white/30 text-white text-sm placeholder:text-white/55 outline-none transition-all duration-300 focus:border-white/80 focus:bg-white/[0.16] focus:ring-2 focus:ring-white/10";

  return (
    <section className="relative min-h-[calc(100vh-80px)] w-full overflow-hidden flex items-center justify-center px-4 py-12 bg-gradient-to-br from-[#160b3c] via-[#351477] to-[#5720a6]">

      {/* Background Lights */}
      <div className="absolute -top-40 -left-32 w-[500px] h-[500px] rounded-full bg-purple-500/25 blur-[120px] pointer-events-none" />

      <div className="absolute -bottom-40 -right-32 w-[500px] h-[500px] rounded-full bg-fuchsia-500/25 blur-[130px] pointer-events-none" />

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[750px] h-[400px] rounded-full border border-purple-400/10 rotate-[-25deg] pointer-events-none" />

      {/* Main Card */}
      <div
        className="
          relative z-10
          w-full max-w-[410px]
          min-h-[570px]
          flex items-center justify-center
          rounded-[30px]
          border border-purple-300/60
          bg-white/[0.12]
          backdrop-blur-2xl
          shadow-[0_20px_70px_rgba(0,0,0,0.30)]
          px-8 py-10 sm:px-9
        "
      >

        {/* Card Highlight */}
        <div className="absolute inset-0 rounded-[30px] bg-gradient-to-br from-white/[0.10] via-transparent to-purple-300/[0.05] pointer-events-none" />

        {/* Content */}
        <div className="relative z-10 w-full max-w-[340px] mx-auto">

          {/* Velora Logo */}
          <div className="flex flex-col items-center mb-6">

            <h1 className="text-[43px] font-extrabold tracking-[-2px] text-white leading-none">
              VELORA<span className="text-purple-300"></span>
            </h1>

<div
  className="flex items-center justify-center gap-3 w-full"
  style={{ marginTop: "20px" }}
>                  <span className="flex-1 h-px bg-white/40" />

              <p className="text-white/85 text-[10px] font-semibold tracking-[3px] whitespace-nowrap">
                YOUR STYLE. YOUR WORLD.
              </p>

              <span className="flex-1 h-px bg-white/40" />
            </div>

          </div>

          {/* Heading */}
          <div className="text-center mb-8">

            <h2 className="text-[27px] font-bold text-white tracking-tight">
              {isLogin ? "Welcome Back" : "Create Account"}
            </h2>

            <p className="text-white/75 text-[14px] mt-2 leading-relaxed">
              {isLogin
                ? ""
                : ""}
            </p>

          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            autoComplete="off"
            noValidate
            className="flex flex-col gap-6"
          >

            {/* Full Name */}
            {!isLogin && (
              <div className="w-full">

                <label className="block text-left text-[14px] font-semibold text-white mb-3">
                  Full Name
                </label>

                <input
                  type="text"
                  name="new-velora-name"
                  autoComplete="off"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your name"
                  className={inputClass}
                />

              </div>
            )}

            {/* Email */}
            <div className="w-full">

              <label className="block text-left text-[14px] font-semibold text-white mb-3">
                Email Address
              </label>

              <input
                type="email"
                name="new-velora-email"
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className={inputClass}
              />

            </div>

            {/* Password */}
            <div className="w-full">

              <label className="block text-left text-[14px] font-semibold text-white mb-3">
                Password
              </label>

              <div className="relative w-full">

                <input
                  type={showPassword ? "text" : "password"}
                  name="new-velora-password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={`${inputClass} pr-[70px]`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-white/80 hover:text-white transition-colors"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>

              </div>

            </div>

            {/* Error */}
            {error && (
              <div className="p-3 rounded-xl bg-red-500/15 border border-red-300/30 text-red-100 text-xs text-center leading-relaxed">
                {error}
              </div>
            )}

            {/* Success */}
            {success && (
              <div className="p-3 rounded-xl bg-green-500/15 border border-green-300/30 text-green-100 text-xs text-center leading-relaxed">
                {success}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="
                w-full h-[54px]
                mt-1
                rounded-2xl
                bg-gradient-to-r from-white to-[#eee8ff]
                text-[#351477]
                text-[15px] font-bold
                shadow-[0_8px_25px_rgba(0,0,0,0.18)]
                transition-all duration-300
                hover:brightness-105
                active:scale-[0.98]
                disabled:opacity-60 disabled:cursor-not-allowed
              "
            >
              {isLoading
                ? "Please wait..."
                : isLogin
                ? "Sign In"
                : "Create Account"}
            </button>

          </form>

          {/* Switch Login / Register */}
<div
  className="flex items-center gap-3 justify-center border-t border-white/20"
  style={{ marginTop: "20px", paddingTop: "20px" }}
>            <span className="flex-1 h-px bg-white/30" />

            <p className="text-[12px] text-white/80 whitespace-nowrap">
              {isLogin
                ? "Don't have an account?  "
                : "Already have an account?"}

              <button
                type="button"
                onClick={switchMode}
                className="ml-1.5 text-white font-bold hover:text-purple-200 transition-colors"
              >
                {isLogin ? "Register" : "Login"}
              </button>
            </p>

            <span className="flex-1 h-px bg-white/30" />

          </div>

        </div>
      </div>
    </section>
  );
}

export default AccountSection;
