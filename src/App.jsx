import React, { useState, useEffect} from 'react';
import './styles.css';
import Meal from './Meal';
import PhysioSearch from './PhysioSearch';

const API_URL = 'http://localhost/fitcare-api';

const MUSCLES_INFOS ={
  chest:'Keep your shoulder blades tucked back during presses to protect the front delts and pecs, and stretch your chest against a doorway to prevent rounded shoulders.',
  shoulders: 'Warm up the rotator cuff with light band external rotations before lifting, and avoid flaring your elbows straight out to the sides on heavy presses.',
  back: 'Brace your core before every pull and hinge from the hips rather than rounding your lower back under heavy loads.',
  arms: 'Warm up your elbows with light high-rep pushdowns first, and avoid aggressively locking out on heavy triceps extensions to keep the tendons healthy.',
  legs: 'Open up your ankles and hips before squatting, keep your knees tracking over your toes, and control the bottom of every rep.',
};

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
  const [activeNav, setActiveNav] = useState('home');
  const [activeNutritionTab, setActiveNutritionTab] = useState('calories');
  const [activeMuscle, setActiveMuscle] = useState('shoulders');

  const [gender, setGender] = useState('male');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [age, setAge] = useState('');
  const [activityLevel, setActivityLevel] = useState('sedentary');
  const [result, setResult] = useState(null);

  const [macroCalories, setMacroCalories] = useState('');
  const [goal, setGoal] = useState('maintain');
  const [macrosResult, setMacrosResult] = useState(null);

  const [activeCommentVideo , setActiveCommentVideo] = useState(null);
  const [commentText , setCommentText] = useState('');
  const [commentStatus, setCommentStatus] = useState('');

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

  useEffect(() => {
  const savedMetrics = localStorage.getItem('fitcare_metrics');
  if (currentUser && savedMetrics) {
    const m = JSON.parse(savedMetrics);
    if (m.gender) setGender(m.gender);
    if (m.weight_kg) setWeight(String(m.weight_kg));
    if (m.height_cm) setHeight(String(m.height_cm));
    if (m.age) setAge(String(m.age));
    if (m.activity_level) setActivityLevel(m.activity_level);
    if (m.daily_calories) setResult(Number(m.daily_calories));

    if (m.protein_g) {
      setMacrosResult({
        targetCals: Number(m.daily_calories),
        protein: Number(m.protein_g),
        carbs: Number(m.carbs_g),
        fats: Number(m.fat_g),
      });
    }
  }
}, []);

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
          localStorage.setItem('fitcare_metrics', JSON.stringify(data.metrics));
          if (data.metrics.gender) setGender(data.metrics.gender);
          if (data.metrics.weight_kg) setWeight(String(data.metrics.weight_kg));
          if (data.metrics.height_cm) setHeight(String(data.metrics.height_cm));
          if (data.metrics.age) setAge(String(data.metrics.age));
          if (data.metrics.activity_level) setActivityLevel(data.metrics.activity_level);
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
    localStorage.removeItem('fitcare_metrics');
    setSaveMessage('');
    setResult(null);
    setMacrosResult(null);
    setWeight('');
    setHeight('');
    setActivityLevel('sedentary');
    setAge('');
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
      const updatedMetrics = {
        gender , 
        age: parseInt(age) || null , 
        weight_kg: parseFloat(weight) || null, 
        height_cm: parseFloat(height) || null , 
        daily_calories : macrosResult ? macrosResult.targetCals : result,
        activity_level: activityLevel,
        protein_g: macrosResult ? macrosResult.protein : 0,
        carbs_g: macrosResult ? macrosResult.carbs : 0,
        fat_g: macrosResult ? macrosResult.fats : 0,
      };
      localStorage.setItem('fitcare_metrics' , JSON.stringify(updatedMetrics));
      setSaveMessage(data.message);
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (err) {
      setSaveMessage('Error saving to database');
    }
  };

  const handleSendComment = async (e, exerciseTitle) => {
    e.preventDefault();
    e.stopPropagation();

    if (!currentUser) {
      setShowAuthModal(true);
      return ;
    }
    if (!commentText.trim()) return;
    
    setCommentStatus('Sending...');

    try{
      const res = await fetch(`${API_URL}/save_comment.php`, {
        method: 'POST',
        headers: {'Content-Type' : 'application/json'},
        body: JSON.stringify({
          client_id : currentUser.client_id,
          exercise_title : exerciseTitle,
          cmt : commentText,
        
        }),
      });

      const data = await res.json();
      setCommentStatus(data.message);
      if (data.success){
        setCommentText ('');
        setTimeout(() => {
          setCommentStatus('');
          setActiveCommentVideo(null);
        } , 1500);
      }
    }catch(err) {
      setCommentStatus('Server error');
    }
  }

  return (
    <div className="app-container">
      <header className="header-bar">
        <span className="brand-title" onClick={()=> setActiveNav('home')} style={{cursor:'pointer'}}>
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

      <div className="nav-wrapper">
        <button
          className = {`btn-home-icon ${activeNav === 'home' ? 'active' : ''}`}
          onClick={() => setActiveNav('home')}
          arial-label="HOME"
        
        ><img src="/photos/home.png" alt="Home Icon"/></button>
        <nav className="top-pill-bar">
        <div
          className="sliding-pill-3"
          style={{
            transform:
              activeNav === 'nutrition'
                ? 'translateX(0%)'
                : activeNav === 'meals'
                ? 'translateX(100%)'
                : activeNav === 'exercises'
                ? 'translateX(200%)'
                : activeNav === 'physiotherapy'
                ? 'translateX(300%)'
                : 'translateX(-120%)',
            opacity: activeNav === 'home' ? 0 : 1,
          }}
        />
        {['nutrition', 'meals', 'exercises', 'physiotherapy'].map((tab) => (
          <button
            key={tab}
            className={`pill-btn ${activeNav === tab ? 'active' : ''}`}
            onClick={() => setActiveNav(tab)}
          >
            {tab}
          </button>
        ))}
      </nav>
      </div>

      <main key={activeNav} className="section-slide">
        {activeNav === 'home' && (
          <div className = "home-hero">
            <img src="/photos/coach.png" alt="" className="hero-athlete"/>
            <h2 className = "hero-title">
              FIT <span className = "text-orange">CARE</span>
            </h2>
            <p className = "hero-subtitle">STREET-LEVEL ATHLETIC CONDITIONING & RECOVERY</p>
            <div className = "home-shortcuts">
              <button className = "shortcut-card" onClick={() => setActiveNav('exercises')}>
                <img src="/photos/workouts.jpeg" alt="" />
                <h3>WORKOUTS</h3>
                <p>Browse exercise videos & target muscle groups</p>
              </button>
              <button className = "shortcut-card" onClick= {() => setActiveNav('nutrition')}>
                <img src="/photos/meals.jpeg" alt="" />
                <h3>NUTRITION</h3>
                <p>Calculate calories, macros & generate meal plans</p>
              </button>
              <button className ="shortcut-card" onClick={() => setActiveNav('physiotherapy')}>
                <img src="/photos/phy.jpeg" alt="" />
                <h3>PHYSIO & REHAB</h3>
                <p>Injury prevention & recovery protocols</p>
              </button>
            </div>
          </div>
        )}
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
                  {EXERCISE_VIDEOS[activeMuscle].map((ex , index) => {
                    const isOpen = activeCommentVideo === ex.title;
                    return (
                      <div key={index} className = "video-item-wrap">
                        <div
                          className ={`video-card ${isOpen ? 'selected' : ''}`}
                          onClick={() => {
                            setActiveCommentVideo(isOpen ? null : ex.title);
                            setCommentText('');
                            setCommentStatus('');
                          }}
                          style={{cursor : 'pointer'}}
                        >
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
                            className = "video-player"
                          />
                          <div className = "video-overlay">
                            <h3 className="video-title">{ex.title}</h3>
                            <p className="video-focus">{ex.focus}</p>
                          </div>
                        </div>
                        {isOpen && (
                          <form
                          className = "video-comment-bar"
                          onSubmit={(e) => handleSendComment(e, ex.title)}
                          onClick={(e) => e.stopPropagation()}
                            >
                              <input type="text"
                               className='video-comment-input'
                               placeholder = {
                                currentUser ? 'Ask a question...' : 'Login to comment...'
                               }
                               value= {commentText}
                               onChange={(e) => setCommentText (e.target.value)} 
                               autoFocus/>

                               <button
                               type='submit'
                               className='btn-comment-send'
                               aria-label="Send comment">
                                ▶
                               </button>
                            </form>
                        )}
                        {isOpen && commentStatus && (
                          <p className='save-msg'>{commentStatus}</p>
                        )}
                      </div>
                        
                    );
                  })}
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
                        onClick={() => setActiveNav('meals')}
                      >
                        View Daily Meal Plan
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
        {activeNav === 'meals' && (
            <div>
              {macrosResult ? (
                <Meal macrosResult={macrosResult}/>)
              :(
                <div className = "empty-state">
                  <h2 className="section-heading">Daily Meal Plan</h2>
                  <p style={{marginBottom: '16px'}}>
                    Calculate your macros first to generate a personalized meal plan!
                  </p>
                  <button
                    className = "btn-primary"
                    onClick={() => setActiveNav ('nutrition')}
                  >Go to Nutrition</button>
                </div>
              )}
            </div>
        )}

        {activeNav === 'physiotherapy' && (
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
                {activeMuscle} INFORMATION
              </h2>
              <div className="empty-state" style={{ textAlign: 'center' , lineHeight:'1.6' , fontWeight: 'bold'}}>
                <p>{MUSCLES_INFOS[activeMuscle]}</p>
              </div>
              <PhysioSearch activeMuscle={activeMuscle} />
          </div>
          </div>
        )}
      </main>
    </div>
  );
}