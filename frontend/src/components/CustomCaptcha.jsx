import React, {
  useState,
  useEffect,
  useRef,
  forwardRef,
  useImperativeHandle,
} from 'react';
import { RefreshCw, Shield, Check, X } from 'lucide-react';

const CustomCaptcha = forwardRef(({ onChange, className = '' }, ref) => {
  const canvasRef = useRef(null);
  const [captchaText, setCaptchaText] = useState('');
  const [userInput, setUserInput] = useState('');
  const [isValid, setIsValid] = useState(null);

  // ✅ ONLY UPPERCASE (fix confusion)
  const generateCaptcha = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  // ✅ Draw CAPTCHA
  const drawCaptcha = (text) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Background
    ctx.fillStyle = '#eef2ff';
    ctx.fillRect(0, 0, width, height);

    // Noise lines
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = `rgba(0,0,0,${Math.random() * 0.2})`;
      ctx.beginPath();
      ctx.moveTo(Math.random() * width, Math.random() * height);
      ctx.lineTo(Math.random() * width, Math.random() * height);
      ctx.stroke();
    }

    // Text (cleaner + readable)
    ctx.font = 'bold 26px monospace';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < text.length; i++) {
      const x = 20 + i * 28;
      const y = height / 2;

      ctx.save();
      ctx.translate(x, y);

      // slight rotation only (not confusing)
      ctx.rotate((Math.random() - 0.5) * 0.2);

      ctx.fillStyle = '#1e3a8a';
      ctx.fillText(text[i], 0, 0);

      ctx.restore();
    }
  };

  const refreshCaptcha = () => {
    const newText = generateCaptcha();
    setCaptchaText(newText);
    setUserInput('');
    setIsValid(null);
    drawCaptcha(newText);

    if (onChange) onChange(null);
  };

  // ✅ FIXED VALIDATION
  const handleInputChange = (e) => {
    const value = e.target.value.toUpperCase(); // force uppercase
    setUserInput(value);

    if (value.length === captchaText.length) {
      const valid = value === captchaText;
      setIsValid(valid);
      if (onChange) onChange(valid ? captchaText : null);
    } else {
      setIsValid(null);
      if (onChange) onChange(null);
    }
  };

  useImperativeHandle(ref, () => ({
    reset: refreshCaptcha,
    isValid: () => userInput === captchaText,
  }));

  useEffect(() => {
    refreshCaptcha();
  }, []);

  return (
    <div className={className}>
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-blue-600" />
          <span className="text-sm font-medium">Security Verification</span>
        </div>

        {/* CAPTCHA */}
        <div className="relative border rounded-lg overflow-hidden">
          <canvas ref={canvasRef} width={200} height={50} />

          <button
            type="button"
            onClick={refreshCaptcha}
            className="absolute top-2 right-2 p-2 bg-white rounded shadow"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Input */}
        <input
          type="text"
          value={userInput}
          onChange={handleInputChange}
          placeholder="Enter code"
          maxLength={6}
          className={`w-full px-4 py-2 border rounded text-center font-mono text-lg ${
            isValid === null
              ? 'border-gray-300'
              : isValid
              ? 'border-green-500 bg-green-50'
              : 'border-red-500 bg-red-50'
          }`}
        />

        {/* Message */}
        {isValid !== null && (
          <div
            className={`text-sm p-2 rounded ${
              isValid
                ? 'text-green-700 bg-green-100'
                : 'text-red-700 bg-red-100'
            }`}
          >
            {isValid ? 'Verification successful!' : "Code doesn't match"}
          </div>
        )}
      </div>
    </div>
  );
});

export default CustomCaptcha;