import React, { useState } from 'react'; 
export default function App() {
  // State variables
  const [activeNav, setActiveNav] = useState('nutrition');
  const [activeNutritionTab, setActiveNutritionTab] = useState('calories');

  const [gender, setGender] = useState('male');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [age, setAge] = useState('');
  const [activityLevel, setActivityLevel] = useState('sedentary');
  const [result, setResult] = useState(null);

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
  // --- MACROS STATE ---
  const [macroCalories, setMacroCalories] = useState(''); // Stores calories for macro split
  const [goal, setGoal] = useState('maintain'); // 'cut', 'maintain', or 'bulk'
  const [macrosResult, setMacrosResult] = useState(null); // Stores calculated grams of P/C/F

  // --- MACROS CALCULATION FUNCTION ---
  const calculateMacros = () => {
    // Uses typed calories, OR automatically pulls from your Calories Calculator result if left empty!
    const baseCals = parseFloat(macroCalories) || result;

    if (!baseCals) {
      alert('Calculate your calories first or enter a calorie number! 💪');
      return;
    }

    // Adjusts total calories based on fitness goal (-400 for cut, +300 for bulk)
    const targetCals =
      goal === 'cut' ? baseCals - 400 :
      goal === 'bulk' ? baseCals + 300 :
      baseCals;

    // Standard bodybuilding split: 30% Protein, 45% Carbs, 25% Fats
    // (Protein & Carbs = 4 kcal per gram | Fats = 9 kcal per gram)
    const protein = Math.round((targetCals * 0.30) / 4);
    const carbs = Math.round((targetCals * 0.45) / 4);
    const fats = Math.round((targetCals * 0.25) / 9);

    setMacrosResult({ targetCals, protein, carbs, fats });
  };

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
      `}</style>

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
                  {result && <h3>Your daily calories intake is: {result} kcal</h3>}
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
                    </div>
                  )}
                </div>
              )}
              
            </div>
          </div>
        )}

        {activeNav === 'exercises' && (
          <div style={styles.tabContent}>
            <h2>Exercises Section 🏋️‍♂️</h2>
            <p>exercises content...</p>
          </div>
        )}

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
};