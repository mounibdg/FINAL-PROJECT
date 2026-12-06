import React, { useState } from 'react'; 
const API_URL = 'http://localhost/fitcare-api';
export default function App() {
 
  const [activeNav, setActiveNav] = useState('nutrition');
  const [activeNutritionTab, setActiveNutritionTab] = useState('calories');

  const [gender, setGender] = useState('male');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [age, setAge] = useState('');
  const [activityLevel, setActivityLevel] = useState('sedentary');
  const [result, setResult] = useState(null);
  const [activeMuscle , setActiveMuscle] = useState('chest');
  const EXERCISE_VIDEOS = {
    chest: [],
    shoulders:[
      {title : 'Standing Machine Lateral Raise',
        focus: 'Side Delts (Constant Tension)',
        src : '/videos/video_1.mp4',
      },
      {title: 'Seated Y-Raises (Dumbbell)',
        focus: 'Side Delts (Strict Isolation)',
        src: '/videos/video_2.mp4',
      },
    ],
    back:[
      {title :'T-Bar Rows',
        focus: 'Upper Back & Mid-Traps',
        src: '/videos/video_3.mp4',
      },
      {title: 'Wide-Grip Lat Pulldown',
        focus: 'Lats & Upper Width',
        src : '/videos/video_4.mp4',
      },
      {
        title : 'Seated Plate-Loaded Row',
        focus : 'Mid-Back Thickness',
        src: '/videos/video_5.mp4',
      },
      {
        title: 'Pull-Ups',
        focus: 'Lats , Teres Major & Upper Back',
        src: '/videos/video_6.mp4',
      },
    ],
    arms:[
      {
        title: 'Smith Machine JM Press',
        focus: 'Triceps (Long & Lateral Heads)',
        src: '/videos/video_7.mp4',
      },
    ],
    legs: [],
  };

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
    if (w>=150 ){
      alert(`holly shit !!! ${w}kg hit the fucking gym bro`);
    }
    

    let bmr = (10 * w) + (6.25 * h) - (5 * a);
    if (gender === 'male') {
      bmr += 5;
    } else {
      bmr -= 161;
    }
    const res = bmr * mult;
    const calories = Math.round(res);
    setResult(calories);
  };
 
  const [macroCalories, setMacroCalories] = useState(''); // Stores calories for macro split
  const [goal, setGoal] = useState('maintain'); // 'cut', 'maintain', or 'bulk'
  const [macrosResult, setMacrosResult] = useState(null); // Stores calculated grams of P/C/F

  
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

    const protein = Math.round((targetCals * 0.30) / 4);
    const carbs = Math.round((targetCals * 0.45) / 4);
    const fats = Math.round((targetCals * 0.25) / 9);

    setMacrosResult({ targetCals, protein, carbs, fats });
  };
  const [currentUser , setCurrentUser] = useState(null);
  const [showAuthModal , setShowAuthModal] = useState(false);
  const [isLoginMode , setIsLoginMode] = useState(true);
  const [authUsername , setAuthUsername] = useState('');
  const [authEmail , setAuthEmail] = useState('');
  const [authPassword , setAuthPassword] = useState('');
  const [authError , setAuthError] = useState('');
  const [saveMessage , setSaveMessage] = useState('');

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = isLoginMode ? `${API_URL}/login.php` : `${API_URL}/register.php`;
    const payload = isLoginMode ? {email: authEmail , password: authPassword} : {username: authUsername , email : authEmail , password: authPassword};
    try{
      const response = await fetch(endpoint, {
        method: 'POST',
        headers : {'Content-Type' : 'application/json'},
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (data.success){
        setCurrentUser(data.user);
        setShowAuthModal(false);
        setAuthUsername('');
        setAuthEmail('');
        setAuthPassword('');

        if (data.metrics){
          if (data.metrics.gender) setGender(data.metrics.gender);
          if (data.metrics.weight_kg) setWeight(String(data.metrics.weight_kg));
          if (data.metrics.height_cm) setHeight(String(data.metrics.height_cm));
          if (data.metrics.age) setAge(String(data.metrics.age));
          if (data.metrics.daily_calories) setResult(Number(data.metrics.daily_calories));
          
          if (data.metrics.protein_g){
            setMacrosResult({
              targetCals: Number(data.metrics.daily_calories),
              protein: Number(data.metrics.protein_g),
              carbs: Number(data.metrics.carbs_g),
              fats: Number(data.metrics.fat_g),
            });
          }
        }
        
        }else{
          setAuthError(data.message || 'Authentication failed');
        }
      
    }catch(err){
        setAuthError('Cannot connect to XAMPP server.');
      }
  };
  const handleLogout = () => {
    setCurrentUser(null);
    setSaveMessage('');
  };

  const saveMetricsToDB = async() => {
    if (!currentUser) return ;
    setSaveMessage('Saving...');
  
  
  try{
    const response = await fetch(`${API_URL}/save_metrics.php` , {
      method: 'POST',
      headers: {'Content-Type' : 'application/json'},
      body: JSON.stringify({
        client_id: currentUser.client_id,
        gender,
        age: parseInt(age) || null , 
        weight_kg: parseFloat(weight) || null,
        height_cm: parseFloat(height) || null ,
        daily_calories: macrosResult ? macrosResult.targetCals : result,
        protein_g: macrosResult ? macrosResult.protein : null,
        carbs_g: macrosResult ? macrosResult.carbs : null,
        fat_g: macrosResult ? macrosResult.fat : null,
      }),
    });

    const data = await response.json();

    setSaveMessage(data.message);

    setTimeout(() => setSaveMessage('') , 3000);
  }catch(err){
    setSaveMessage('Error saving to database');
  }};

  return (
    <div style={styles.container}>
      <style>{`
        .nav-btn-hover {
          transition: transform 0.2s ease, background-color 0.2s ease;
        }
        .nav-btn-hover:hover {
          transform: translateY(-2px);
          background-color: rgba(0, 0, 0, 0.06);
        }
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .section-slide {
          animation: slideIn 0.3s ease-out forwards;
        }
        .video-card-hover {
          position: relative;
          overflow: hidden;
          border-radius: 22px;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }
        .video-card-hover:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 22px rgba(0, 0, 0, 0.25);
        }
        .video-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to top,
            rgba(0, 0, 0, 0.85) 0%,
            rgba(0, 0, 0, 0.35) 55%,
            rgba(0, 0, 0, 0.05) 100%
          );
          color: #fff;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          text-align: left;
          padding: 18px 16px 48px 16px;
          opacity: 0;
          transition: opacity 0.25s ease;
          pointer-events: none;
        }
        .video-card-hover:hover .video-overlay {
          opacity: 1;
        }
      `}</style>

      <div style={styles.headerBar}>
        <span style={styles.brandTitle}>fitCare</span>
        {currentUser? (
          <div style={styles.userBadge}>
            <span>Hi, <strong>{currentUser.username}</strong></span>
            <button style = {styles.logoutBtn} onClick={handleLogout}>Logout</button>
          </div>
        ) : (
          <button 
            style={styles.authTriggerBtn}
            onClick={() => {setAuthError(''); setShowAuthModal(true);}}>Login / Sign Up</button>
        )}
      </div>

      {showAuthModal && (
        <div style={styles.modalOverlay} onClick={() => setShowAuthModal(false)}>
        <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        <button style={styles.closeModalBtn} onClick={() => setShowAuthModal(false)}>✕</button>
        <h2 style={{marginBottom: '6px'}}>
          {isLoginMode ? 'Welcom Back' : 'Create Account'}
        </h2>
        <p style={{fontSize : '14px' , color: '#666' , marginBottom: '16px'}}>
          {isLoginMode ? 'log in to load & save your metrics.' : 'Sign up to save your fitness stats.'}
        </p>

        <form onSubmit={handleAuthSubmit} style={styles.inputGroup}>
          {!isLoginMode && (
            <input
              style={styles.input}
              type="text"
              placeholder="Username"
              value={authUsername} 
              onChange={(e) => setAuthUsername(e.target.value)} required/>
          )}
          <input
          style={styles.input}
          type="email"
          placeholder="Email"
          value={authEmail}
          onChange={(e) => setAuthEmail(e.target.value)} required/>

          <input
            style={styles.input}
            type="password"
            placeholder ="Password"
            value={authPassword}
            onChange={(e) => setAuthPassword(e.target.value)}required/>

        {authError && <p style = {styles.errorText}>{authError}</p>}
        <button type="submit" style={styles.calcBtn}>
          {isLoginMode ? 'Login' : 'Sign Up'}
        </button>
        </form>
        <p style={{marginTop:'14px' , fontSize: '14px'}}>
          {isLoginMode ? "Don't have an account?" : 'Already have an account?'}
          <span style={styles.switchAuthLink}
             onClick ={() => {setIsLoginMode(!isLoginMode) ; setAuthError('');}}>
              {isLoginMode ? 'Sign Up' : 'Login'}
             </span>
        </p>
        </div></div>
      )}

      {/* 1. Top Fixed Panel with Sliding Pill */}
      <div style={styles.topPanel}>
        <div
          style={{
            ...styles.slidingPill,
            transform:
              activeNav === 'exercises'
                ? 'translateX(0%)'
                : activeNav === 'nutrition'
                ? 'translateX(100%)'
                : 'translateX(200%)',
          }}
        />

        <button
          className="nav-btn-hover"
          style={activeNav === 'exercises' ? styles.activeNavBtn : styles.navBtn}
          onClick={() => setActiveNav('exercises')}
        >
          Exercises
        </button>

        <button
          className="nav-btn-hover"
          style={activeNav === 'nutrition' ? styles.activeNavBtn : styles.navBtn}
          onClick={() => setActiveNav('nutrition')}
        >
          Nutrition
        </button>

        <button
          className="nav-btn-hover"
          style={activeNav === 'physiotherapy' ? styles.activeNavBtn : styles.navBtn}
          onClick={() => setActiveNav('physiotherapy')}
        >
          Physiotherapy
        </button>
      </div>

      {/* 2. Main Content Area (key={activeNav} triggers the slide animation on switch) */}
      <div key={activeNav} className="section-slide" style={styles.content}>
        {activeNav === 'nutrition' && (
          <div>
            {/* Sub-panel for CALORIES / MACROS */}
            <div style={styles.subPanel}>
              <button
                style={activeNutritionTab === 'calories' ? styles.activeSubBtn : styles.subBtn}
                onClick={() => setActiveNutritionTab('calories')}
              >
                CALORIES
              </button>
              <button
                style={activeNutritionTab === 'macros' ? styles.activeSubBtn : styles.subBtn}
                onClick={() => setActiveNutritionTab('macros')}
              >
                MACROS
              </button>
            </div>

            {/* Display Calculator or Macros Content */}
            <div style={styles.tabContent}>
              {activeNutritionTab === 'calories' ? (
                <div style={styles.inputGroup}>
                  <h2>Calories Calculator ⚡</h2>
                  <select style={styles.input} value={gender} onChange={(e) => setGender(e.target.value)}>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                  <input
                    style={styles.input}
                    type="number"
                    placeholder="Weight (kg)"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                  /> 
                  <input
                    style={styles.input}
                    type="number"
                    placeholder="Height (cm)"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                  />
                  <input
                    style={styles.input}
                    type="number"
                    placeholder="Age"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                  />
                  <select
                    style={styles.input}
                    value={activityLevel}
                    onChange={(e) => setActivityLevel(e.target.value)}
                  >
                    <option value="sedentary">Sedentary</option>
                    <option value="light">Lightly Active</option>
                    <option value="moderate">Moderately Active</option>
                    <option value="active">Active</option>
                    <option value="very-active">Very Active</option>
                  </select>
                  <button style={styles.calcBtn} onClick={calculateCalories}>
                    Calculate 🔥
                  </button>
                  {result && (
                    <div>
                      <h3>Your daily calories intake is: {result} kcal</h3>
                      {currentUser && (
                        <button style={styles.saveBtn} onClick={saveMetricsToDB}>
                          Save to Profile 💾
                        </button>
                      )}
                      {saveMessage && <p style={styles.saveMsg}>{saveMessage}</p>}
                    </div>
                  )}
                </div>
              ) : (
                <div style={styles.inputGroup}>
                  <h2>Macros Breakdown 🍗</h2>

                  {/* Goal Selector */}
                  <select
                    style={styles.input}
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                  >
                    <option value="cut">Cut (-400 kcal)</option>
                    <option value="maintain">Maintain Weight</option>
                    <option value="bulk">Lean Bulk (+300 kcal)</option>
                  </select>

                  {/* Optional Calorie Override (auto-fills placeholder if you already calculated TDEE!) */}
                  <input
                    style={styles.input}
                    type="number"
                    placeholder={result ? `Using ${result} kcal (or type custom)` : 'Daily Calories (kcal)'}
                    value={macroCalories}
                    onChange={(e) => setMacroCalories(e.target.value)}
                  />

                  <button style={styles.calcBtn} onClick={calculateMacros}>
                    Calculate Macros 📊
                  </button>

                  {/* Macros Output Box */}
                  {macrosResult && (
                    <div style={styles.macroBox}>
                      <p><strong>Target:</strong> {macrosResult.targetCals} kcal/day</p>
                      <p>🥩 <strong>Protein:</strong> {macrosResult.protein}g</p>
                      <p>🍚 <strong>Carbs:</strong> {macrosResult.carbs}g</p>
                      <p>🥑 <strong>Fats:</strong> {macrosResult.fats}g</p>
                      {currentUser && (
                        <button style={styles.saveBtn} onClick={saveMetricsToDB}>
                          Save Macros to Profile 💾
                        </button>
                      )}
                      {saveMessage && <p style={styles.saveMsg}>{saveMessage}</p>}
                    </div>
                  )}
                </div>
              )}
              
            </div>
          </div>
        )}

        {activeNav === 'exercises' && (
          <div>
            <div style = {styles.musclePanel}>
              <div
                style={{
                  ...styles.muscleSlidingPill,
                  transform:
                  activeMuscle === 'chest'
                  ?'translateX(0%)'
                  : activeMuscle === 'shoulders'
                  ? 'translateX(100%)'
                  : activeMuscle === 'back'
                  ? 'translateX(200%)'
                  : activeMuscle === 'arms'
                  ? 'translateX(300%)'
                  : 'translateX(400%)',}}/>

                  {['chest' , 'shoulders' , 'back' , 'arms' , 'legs'].map((muscle) => (
                    <button
                    key = {muscle}
                    className="nav-btn-hover"
                    style={activeMuscle === muscle ? styles.activeMuscleBtn : styles.muscleBtn}
                    onClick={() => setActiveMuscle(muscle)}>
                      {muscle.charAt(0).toUpperCase() + muscle.slice(1)}
                    </button>
                  ))}
            </div>
            <div key={activeMuscle} className="section-slide" style={styles.tabContent}>
              <h2>{activeMuscle.toUpperCase()} EXERCISES</h2>
              {EXERCISE_VIDEOS[activeMuscle].length > 0 ?(
                <div style= {styles.videoGrid}>
                  {EXERCISE_VIDEOS[activeMuscle].map((ex, index) => (
                <div key={index} className="video-card-hover" style={styles.videoCard}>
                  <video 
                  src={ex.src}
                    controls
                    muted
                    loop
                    playsInline
                    style={styles.videoPlayer}/>
                    <div className = "video-overlay">
                      <h3 style = {styles.videoTitle}>{ex.title}</h3>
                      <p style={styles.videoFocus}>{ex.focus}</p>

                    </div>
            
                  </div>
                ))}
            </div>):(
              <p style={{ color: '#666' }}> No videos uploaded for this muscle group yet!</p>)}
          </div>
          </div>)}

        {activeNav === 'physiotherapy' && (
          <div style={styles.tabContent}>
            <h2>Physiotherapy & Injury Prevention 🩹</h2>
            <p>injury prevention and recovery guides...</p>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    fontFamily: 'Arial, sans-serif',
    maxWidth: '800px',
    margin: '0 auto',
    padding: '20px',
    textAlign: 'center',
    color: '#333',
  },
  topPanel: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    border: '2px solid #333',
    borderRadius: '40px',
    padding: '6px',
    marginBottom: '20px',
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  slidingPill: {
    position: 'absolute',
    top: '6px',
    left: '6px',
    bottom: '6px',
    width: 'calc((100% - 12px) / 3)',
    backgroundColor: '#333',
    borderRadius: '30px',
    transition: 'transform 0.35s cubic-bezier(0.25, 1, 0.5, 1)',
    zIndex: 0,
  },
  navBtn: {
    flex: 1,
    position: 'relative',
    zIndex: 1,
    background: 'transparent',
    color: '#333',
    border: 'none',
    fontSize: '18px',
    fontWeight: 'bold',
    borderRadius: '30px',
    cursor: 'pointer',
    padding: '10px 0',
    transition: 'color 0.3s ease',
  },
  activeNavBtn: {
    flex: 1,
    position: 'relative',
    zIndex: 1,
    background: 'transparent',
    color: '#fff',
    border: 'none',
    fontSize: '18px',
    fontWeight: 'bold',
    borderRadius: '30px',
    cursor: 'pointer',
    padding: '10px 0',
    transition: 'color 0.3s ease',
  },
  subPanel: {
    display: 'flex',
    justifyContent: 'space-around',
    border: '2px solid #333',
    borderRadius: '30px',
    padding: '8px',
    margin: '0 auto 20px auto',
    maxWidth: '500px',
    backgroundColor: '#fff',
  },
  subBtn: {
    background: 'none',
    border: 'none',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    padding: '8px 16px',
    color: '#333',
  },
  activeSubBtn: {
    background: '#333',
    color: '#fff',
    border: 'none',
    fontSize: '16px',
    fontWeight: 'bold',
    borderRadius: '20px',
    cursor: 'pointer',
    padding: '8px 16px',
  },
  tabContent: {
    marginTop: '30px',
    fontSize: '18px',
  },
  content: {
    marginTop: '20px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    maxWidth: '350px',
    margin: '0 auto',
  },
  input: {
    padding: '10px',
    borderRadius: '8px',
    border: '1px solid #ccc',
    fontSize: '16px',
  },
  calcBtn: {
    padding: '12px',
    backgroundColor: '#333',
    color: '#fff',
    border: 'none',
    borderRadius: '25px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  headerBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  brandTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
  },
  authTriggerBtn: {
    padding: '8px 16px',
    backgroundColor: '#333',
    color: '#fff',
    border: 'none',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  userBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    backgroundColor: '#f3f3f3',
    padding: '6px 14px',
    borderRadius: '20px',
    border: '1px solid #ccc',
    fontSize: '14px',
  },
  logoutBtn: {
    padding: '4px 10px',
    backgroundColor: '#d9534f',
    color: '#fff',
    border: 'none',
    borderRadius: '14px',
    fontSize: '12px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalCard: {
    position: 'relative',
    backgroundColor: '#fff',
    padding: '28px 24px',
    borderRadius: '20px',
    width: '90%',
    maxWidth: '380px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
  },
  closeModalBtn: {
    position: 'absolute',
    top: '14px',
    right: '16px',
    background: 'none',
    border: 'none',
    fontSize: '18px',
    fontWeight: 'bold',
    cursor: 'pointer',
    color: '#666',
  },
  errorText: {
    color: '#d9534f',
    fontSize: '13px',
    margin: 0,
    fontWeight: 'bold',
  },
  switchAuthLink: {
    color: '#007bff',
    fontWeight: 'bold',
    cursor: 'pointer',
    textDecoration: 'underline',
  },
  saveBtn: {
    marginTop: '10px',
    padding: '10px 18px',
    backgroundColor: '#28a745',
    color: '#fff',
    border: 'none',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  saveMsg: {
    color: '#28a745',
    fontSize: '14px',
    fontWeight: 'bold',
    marginTop: '8px',
  },
  macroBox: {
    marginTop: '12px',
    padding: '14px',
    border: '2px solid #333',
    borderRadius: '16px',
    backgroundColor: '#f9f9f9',
  },
  musclePanel: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    border: '2px solid #333',
    borderRadius: '40px',
    padding: '6px',
    margin: '0 auto 20px auto',
    maxWidth: '650px',
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  muscleSlidingPill: {
    position: 'absolute',
    top: '6px',
    left: '6px',
    bottom: '6px',
    width: 'calc((100% - 12px) / 5)',
    backgroundColor: '#333',
    borderRadius: '30px',
    transition: 'transform 0.35s cubic-bezier(0.25, 1, 0.5, 1)',
    zIndex: 0,
  },
  muscleBtn: {
    flex: 1,
    position: 'relative',
    zIndex: 1,
    background: 'transparent',
    color: '#333',
    border: 'none',
    fontSize: '15px',
    fontWeight: 'bold',
    borderRadius: '30px',
    cursor: 'pointer',
    padding: '10px 0',
    transition: 'color 0.3s ease',
  },
  activeMuscleBtn: {
    flex: 1,
    position: 'relative',
    zIndex: 1,
    background: 'transparent',
    color: '#fff',
    border: 'none',
    fontSize: '15px',
    fontWeight: 'bold',
    borderRadius: '30px',
    cursor: 'pointer',
    padding: '10px 0',
    transition: 'color 0.3s ease',
  },
  videoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
    gap: '18px',
    marginTop: '20px',
  },
  videoCard: {
    border: '2px solid #333',
    borderRadius: '22px',
    backgroundColor: '#000',
    height: '360px',
  },
  videoTitle: {
    margin: '0 0 4px 0',
    fontSize: '17px',
    fontWeight: 'bold',
    color: '#fff',
  },
  videoFocus: {
    margin: 0,
    fontSize: '13px',
    color: '#e0e0e0',
  },
  videoPlayer: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
};