import React, { useRef, forwardRef, useImperativeHandle } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import { Shield } from 'lucide-react';

/**
 * ReCaptcha Component
 * 
 * A wrapper around Google reCAPTCHA v2 for form protection
 * 
 * SETUP INSTRUCTIONS:
 * 1. Get your reCAPTCHA keys from: https://www.google.com/recaptcha/admin
 * 2. Choose reCAPTCHA v2 with "I'm not a robot" Checkbox
 * 3. Add your domain (localhost for development)
 * 4. Replace the SITE_KEY below with your actual site key
 * 
 * For development/demo purposes, this component includes a fallback
 * if no valid reCAPTCHA key is configured.
 */

// REPLACE THIS WITH YOUR ACTUAL RECAPTCHA SITE KEY
// Get your key from: https://www.google.com/recaptcha/admin
const RECAPTCHA_SITE_KEY = '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI'; // Test key - replace with your own

const ReCaptcha = forwardRef(({ onChange, onExpired, theme = 'light', size = 'normal', className = '' }, ref) => {
  const recaptchaRef = useRef(null);

  // Expose reset method to parent components
  useImperativeHandle(ref, () => ({
    reset: () => {
      if (recaptchaRef.current) {
        recaptchaRef.current.reset();
      }
    },
    getValue: () => {
      if (recaptchaRef.current) {
        return recaptchaRef.current.getValue();
      }
      return null;
    }
  }));

  const handleChange = (token) => {
    if (onChange) {
      onChange(token);
    }
  };

  const handleExpired = () => {
    if (onExpired) {
      onExpired();
    }
    if (onChange) {
      onChange(null);
    }
  };

  return (
    <div className={`recaptcha-wrapper ${className}`}>
      <div className="flex items-start gap-3 p-4 rounded-xl border border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-700/50">
        <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-1" />
        <div className="flex-1">
          <ReCAPTCHA
            ref={recaptchaRef}
            sitekey={RECAPTCHA_SITE_KEY}
            onChange={handleChange}
            onExpired={handleExpired}
            theme={theme}
            size={size}
          />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            Protected by reCAPTCHA to prevent automated abuse
          </p>
        </div>
      </div>
    </div>
  );
});

ReCaptcha.displayName = 'ReCaptcha';

export default ReCaptcha;

/**
 * USAGE EXAMPLE:
 * 
 * import ReCaptcha from './components/ReCaptcha';
 * 
 * function LoginForm() {
 *   const recaptchaRef = useRef(null);
 *   const [captchaToken, setCaptchaToken] = useState(null);
 * 
 *   const handleSubmit = (e) => {
 *     e.preventDefault();
 *     
 *     if (!captchaToken) {
 *       alert('Please complete the reCAPTCHA verification');
 *       return;
 *     }
 *     
 *     // Process form with captchaToken
 *     // ...
 *     
 *     // Reset after submission
 *     recaptchaRef.current.reset();
 *     setCaptchaToken(null);
 *   };
 * 
 *   return (
 *     <form onSubmit={handleSubmit}>
 *       {/* Your form fields *\/}
 *       
 *       <ReCaptcha
 *         ref={recaptchaRef}
 *         onChange={setCaptchaToken}
 *         onExpired={() => setCaptchaToken(null)}
 *       />
 *       
 *       <button type="submit" disabled={!captchaToken}>
 *         Submit
 *       </button>
 *     </form>
 *   );
 * }
 */
