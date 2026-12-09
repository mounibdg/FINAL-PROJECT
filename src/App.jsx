import React, { useState } from 'react';
import './styles.css';
import Meal from './Meal';

const API_URL = 'http://localhost/fitcare-api';

const EXERCISE_VIDEOS = {
  chest: [],
  shoulders: [
    {
      title: 'Standing Machine Lateral Raise',
      focus: 'Side Delts (Constant Tension)',
      src: '/videos/video_1.mp4',
    },
    {
      title: 'Seated Y-Raises (Dumbbell)',
      focus: 'Side Delts (Strict Isolation)',
      src: '/videos/video_2.mp4',
    },
  ],
  back: [
    {
      title: 'T-Bar Rows',
      focus: 'Upper Back & Mid-Traps',
      src: '/videos/video_3.mp4',
    },
    {
      title: 'Wide-Grip Lat Pulldown',
      focus: 'Lats & Upper Width',
      src: '/videos/video_4.mp4',
    },
    {
      title: 'Seated Plate-Loaded Row',
      focus: 'Mid-Back Thickness',
      src: '/videos/video_5.mp4',
    },
    {
      title: 'Pull-Ups',
      focus: 'Lats, Teres Major & Upper Back',
      src: '/videos/video_6.mp4',
    },
  ],
  arms: [
    {
      title: 'Smith Machine JM Press',
      focus: 'Triceps (Long & Lateral Heads)',
      src: '/videos/video_7.mp4',
    },
  ],
  legs: [],
};

export default function App() {
  const [activeNav, setActiveNav] = useState('exercises');
  const [activeNutritionTab, setActiveNutritionTab] = useState('calories');
  const [activeMuscle, setActiveMuscle] = useState('shoulders');
  const [showMeals, setShowMeals] = useState(false);

  const [gender, setGender] = useState('male');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [age, setAge] = useState('');
  const [activityLevel, setActivityLevel] = useState('sedentary');
  const [result, setResult] = useState(null);

  const [macroCalories, setMacroCalories] = useState('');
  const [goal, setGoal] = useState('maintain');
  const [macrosResult, setMacrosResult] = useState(null);

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('fitcare_user');
    return saved ? JSON.parse(saved) : null;
  });  
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [authUsername, setAuthUsername] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');

  const calculateCalories = () => {
    const w = parseFloat(weight);
    const h = parseFloat(height);
    const a = parseFloat(age);
    const mult =
      activityLevel === 'sedentary' ? 1.2 :
      activityLevel === 'light' ? 1.375 :
      activityLevel === 'moderate' ? 1.55 :
      activityLevel === 'active' ? 1.725 : 1.9;

    if (!w || !h || !a) {
      alert('type your shits bruh');
      return;
    }
    if (w >= 150) {
      alert(`holly shit !!! ${w}kg hit the fucking gym bro`);
    }

    let bmr = (10 * w) + (6.25 * h) - (5 * a);
    bmr += gender === 'male' ? 5 : -161;
    setResult(Math.round(bmr * mult));
  };

  const calculateMacros = () => {
    const baseCals = parseFloat(macroCalories) || result;
    if (!baseCals) {
      alert('Calculate your calories first or enter a calorie number! 💪');
      return;
    }

    const targetCals =
      goal === 'cut' ? baseCals - 400 :
      goal === 'bulk' ? baseCals + 300 :
      baseCals;

    setMacrosResult({
      targetCals,
      protein: Math.round((targetCals * 0.30) / 4),
      carbs: Math.round((targetCals * 0.45) / 4),
      fats: Math.round((targetCals * 0.25) / 9),
    });
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = isLoginMode ? `${API_URL}/login.php` : `${API_URL}/register.php`;
    const payload = isLoginMode
      ? { email: authEmail, password: authPassword }
      : { username: authUsername, email: authEmail, password: authPassword };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (data.success) {
        setCurrentUser(data.user);
        localStorage.setItem('fitcare_user' , JSON.stringify(data.user));
        setShowAuthModal(false);
        setAuthUsername('');
        setAuthEmail('');
        setAuthPassword('');

        if (data.metrics) {
          if (data.metrics.gender) setGender(data.metrics.gender);
          if (data.metrics.weight_kg) setWeight(String(data.metrics.weight_kg));
          if (data.metrics.height_cm) setHeight(String(data.metrics.height_cm));
          if (data.metrics.age) setAge(String(data.metrics.age));
          if (data.metrics.daily_calories) setResult(Number(data.metrics.daily_calories));

          if (data.metrics.protein_g) {
            setMacrosResult({
              targetCals: Number(data.metrics.daily_calories),
              protein: Number(data.metrics.protein_g),
              carbs: Number(data.metrics.carbs_g),
              fats: Number(data.metrics.fat_g),
            });
          }
        }
      } else {
        setAuthError(data.message || 'Authentication failed');
      }
    } catch (err) {
      setAuthError('Cannot connect to XAMPP server.');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('fitcare_user');
    setSaveMessage('');
  };

  const saveMetricsToDB = async () => {
    if (!currentUser) return;
    setSaveMessage('Saving...');

    try {
      const response = await fetch(`${API_URL}/save_metrics.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: currentUser.client_id,
          gender,
          age: parseInt(age) || null,
          weight_kg: parseFloat(weight) || null,
          height_cm: parseFloat(height) || null,
          daily_calories: macrosResult ? macrosResult.targetCals : result,
          protein_g: macrosResult ? macrosResult.protein : 0,
          carbs_g: macrosResult ? macrosResult.carbs : 0,
          fat_g: macrosResult ? macrosResult.fats : 0,
        }),
      });
      const data = await response.json();
      setSaveMessage(data.message);
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (err) {
      setSaveMessage('Error saving to database');
    }
  };

  return (
    <div className="app-container">
      <header className="header-bar">
        <span className="brand-title">
          fit<span>Care</span>
        </span>
        {currentUser ? (
          <div className="user-badge">
            <span>
              Hi, <strong>{currentUser.username}</strong>
            </span>
            <button className="btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        ) : (
          <button
            className="btn-brutal"
            onClick={() => {
              setAuthError('');
              setShowAuthModal(true);
            }}
          >
            Login / Sign Up
          </button>
        )}
      </header>

      {showAuthModal && (
        <div className="modal-overlay" onClick={() => setShowAuthModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowAuthModal(false)}>
              ✕
            </button>
            <h2 className="modal-title">
              {isLoginMode ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p className="modal-sub">
              {isLoginMode
                ? 'Log in to load & save your metrics.'
                : 'Sign up to save your fitness stats.'}
            </p>

            <form onSubmit={handleAuthSubmit} className="form-stack">
              {!isLoginMode && (
                <input
                  className="form-input"
                  type="text"
                  placeholder="Username"
                  value={authUsername}
                  onChange={(e) => setAuthUsername(e.target.value)}
                  required
                />
              )}
              <input
                className="form-input"
                type="email"
                placeholder="Email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                required
              />
              <input
                className="form-input"
                type="password"
                placeholder="Password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                required
              />
              {authError && <p className="error-text">{authError}</p>}
              <button type="submit" className="btn-primary">
                {isLoginMode ? 'Login' : 'Sign Up'}
              </button>
            </form>

            <p style={{ marginTop: '16px', fontSize: '14px' }}>
              {isLoginMode ? "Don't have an account?" : 'Already have an account?'}
              <span
                className="switch-link"
                onClick={() => {
                  setIsLoginMode(!isLoginMode);
                  setAuthError('');
                }}
              >
                {isLoginMode ? 'Sign Up' : 'Login'}
              </span>
            </p>
          </div>
        </div>
      )}

      <nav className="top-pill-bar">
        <div
          className="sliding-pill-3"
          style={{
            transform:
              activeNav === 'exercises'
                ? 'translateX(0%)'
                : activeNav === 'nutrition'
                ? 'translateX(100%)'
                : 'translateX(200%)',
          }}
        />
        {['exercises', 'nutrition', 'physiotherapy'].map((tab) => (
          <button
            key={tab}
            className={`pill-btn ${activeNav === tab ? 'active' : ''}`}
            onClick={() => setActiveNav(tab)}
          >
            {tab}
          </button>
        ))}
      </nav>

      <main key={activeNav} className="section-slide">
        {activeNav === 'exercises' && (
          <div>
            <div className="muscle-pill-bar">
              <div
                className="sliding-pill-5"
                style={{
                  transform:
                    activeMuscle === 'chest'
                      ? 'translateX(0%)'
                      : activeMuscle === 'shoulders'
                      ? 'translateX(100%)'
                      : activeMuscle === 'back'
                      ? 'translateX(200%)'
                      : activeMuscle === 'arms'
                      ? 'translateX(300%)'
                      : 'translateX(400%)',
                }}
              />
              {['chest', 'shoulders', 'back', 'arms', 'legs'].map((muscle) => (
                <button
                  key={muscle}
                  className={`pill-btn ${activeMuscle === muscle ? 'active' : ''}`}
                  onClick={() => setActiveMuscle(muscle)}
                >
                  {muscle}
                </button>
              ))}
            </div>

            <div key={activeMuscle} className="section-slide">
              <h2 className="section-heading">
                {activeMuscle} Exercises
                <span className="badge-count">
                  {EXERCISE_VIDEOS[activeMuscle].length} VIDEOS
                </span>
              </h2>

              {EXERCISE_VIDEOS[activeMuscle].length > 0 ? (
                <div className="video-grid">
                  {EXERCISE_VIDEOS[activeMuscle].map((ex, index) => (
                    <div key={index} className="video-card">
                      <video
                        key={ex.src}
                        src={ex.src}
                        autoPlay
                        muted
                        loop
                        playsInline
                        onLoadedData={(e) => {
                          e.target.muted = true;
                          e.target.play().catch(() => {});
                        }}
                        className="video-player"
                      />
                      <div className="video-overlay">
                        <h3 className="video-title">{ex.title}</h3>
                        <p className="video-focus">{ex.focus}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  No videos uploaded for {activeMuscle} yet! 💪
                </div>
              )}
            </div>
          </div>
        )}

        {activeNav === 'nutrition' && (
          <div>
            <div className="sub-pill-bar">
              <button
                className={`sub-btn ${activeNutritionTab === 'calories' ? 'active' : ''}`}
                onClick={() => setActiveNutritionTab('calories')}
              >
                CALORIES
              </button>
              <button
                className={`sub-btn ${activeNutritionTab === 'macros' ? 'active' : ''}`}
                onClick={() => setActiveNutritionTab('macros')}
              >
                MACROS
              </button>
            </div>

            <div className="calc-card">
              {activeNutritionTab === 'calories' ? (
                <div className="form-stack">
                  <h2 className="section-heading">Calories Calculator ⚡</h2>
                  <select
                    className="form-input"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                  <input
                    className="form-input"
                    type="number"
                    placeholder="Weight (kg)"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                  />
                  <input
                    className="form-input"
                    type="number"
                    placeholder="Height (cm)"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                  />
                  <input
                    className="form-input"
                    type="number"
                    placeholder="Age"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                  />
                  <select
                    className="form-input"
                    value={activityLevel}
                    onChange={(e) => setActivityLevel(e.target.value)}
                  >
                    <option value="sedentary">Sedentary</option>
                    <option value="light">Lightly Active</option>
                    <option value="moderate">Moderately Active</option>
                    <option value="active">Active</option>
                    <option value="very-active">Very Active</option>
                  </select>
                  <button className="btn-primary" onClick={calculateCalories}>
                    Calculate 🔥
                  </button>

                  {result && (
                    <div className="result-box">
                      <h3>Daily Intake: {result} kcal</h3>
                      {currentUser && (
                        <button className="btn-save" onClick={saveMetricsToDB}>
                          Save to Profile 💾
                        </button>
                      )}
                      {saveMessage && <p className="save-msg">{saveMessage}</p>}
                    </div>
                  )}
                </div>
              ) : (
                <div className="form-stack">
                  <h2 className="section-heading">Macros Breakdown 🍗</h2>
                  <select
                    className="form-input"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                  >
                    <option value="cut">Cut (-400 kcal)</option>
                    <option value="maintain">Maintain Weight</option>
                    <option value="bulk">Lean Bulk (+300 kcal)</option>
                  </select>
                  <input
                    className="form-input"
                    type="number"
                    placeholder={
                      result ? `Using ${result} kcal (or type custom)` : 'Daily Calories (kcal)'
                    }
                    value={macroCalories}
                    onChange={(e) => setMacroCalories(e.target.value)}
                  />
                  <button className="btn-primary" onClick={calculateMacros}>
                    Calculate Macros 📊
                  </button>

                  {macrosResult && (
                    <div className="result-box">
                      <div className="macro-row">
                        <span>Target</span>
                        <strong>{macrosResult.targetCals} kcal/day</strong>
                      </div>
                      <div className="macro-row">
                        <span>🥩 Protein</span>
                        <strong>{macrosResult.protein}g</strong>
                      </div>
                      <div className="macro-row">
                        <span>🍚 Carbs</span>
                        <strong>{macrosResult.carbs}g</strong>
                      </div>
                      <div className="macro-row">
                        <span>🥑 Fats</span>
                        <strong>{macrosResult.fats}g</strong>
                      </div>
                      {currentUser && (
                        <button className="btn-save" onClick={saveMetricsToDB}>
                          Save Macros to Profile 💾
                        </button>
                      )}
                      {saveMessage && <p className="save-msg">{saveMessage}</p>}

                      <button
                        className="btn-meal-gen"
                        onClick={() => setShowMeals(!showMeals)}
                      >
                        {showMeals ? 'Hide Meal Plan ✕' : 'Generate Daily Meal Plan 🥗'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {activeNutritionTab === 'macros' && macrosResult && showMeals && (
              <Meal macrosResult={macrosResult} />
            )}
          </div>
        )}

        {activeNav === 'physiotherapy' && (
          <div className="empty-state">
            <h2 className="section-heading">Physiotherapy & Rehab 🩹</h2>
            <p>Injury prevention and recovery protocols coming soon.</p>
          </div>
        )}
      </main>
    </div>
  );
}