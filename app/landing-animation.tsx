'use client';

import { useEffect, useState } from 'react';

export default function LandingAnimation({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [progress, setProgress] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const spinTimer = window.setTimeout(() => setStep(1), 200);
    const revealTimer = window.setTimeout(() => setStep(2), 3000);
    const progressTimer = window.setInterval(() => setProgress(value => Math.min(100, value + 1.25)), 50);
    const finishTimer = window.setTimeout(() => {
      setFadeOut(true);
      window.setTimeout(onComplete, 700);
    }, 5000);

    return () => {
      window.clearTimeout(spinTimer);
      window.clearTimeout(revealTimer);
      window.clearTimeout(finishTimer);
      window.clearInterval(progressTimer);
    };
  }, [onComplete]);

  return <div className={`landing-animation ${fadeOut ? 'landing-animation-hidden' : ''}`} aria-label="Loading MS Properties">
    <div className="landing-mark">
      <span className={`landing-letter landing-letter-m ${step === 2 ? 'landing-letter-visible' : ''}`}>M</span>
      <img className={`landing-flower ${step > 0 ? 'landing-logo-visible' : ''}`} src="/marketing/flower.png" alt="MS Properties flower mark" />
      <span className={`landing-letter landing-letter-s ${step === 2 ? 'landing-letter-visible' : ''}`}>S</span>
      <span className={`landing-properties ${step === 2 ? 'landing-properties-visible' : ''}`}>PROPERTIES</span>
    </div>
    <div className="landing-progress-wrap"><div className="landing-progress"><span style={{ width: `${progress}%` }} /></div><small>{step === 2 ? 'WELCOME' : <>LOADING<span className="loading-dots">...</span></>}</small></div>
  </div>;
}
