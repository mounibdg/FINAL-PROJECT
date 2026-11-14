import React , {useState} from 'react';

export default function App(){
    const [activeNav , setActiveNav] = useState ('nutrition');
    const [activeNutrititonTab , setActiveNutririonTab] = useState('calories');

    return (
        <div style = {styles.container}>
             {/* 1 . Top Fixed Panel */}
            <div style = {styles.topPanel}>
                <button
                style={activeNab === 'exercises' ? styles.activeNabBtn : styles.navBtn}
                onClick={() => setActiveNav('exercises')}>Exercises</button>
                <button style={activeNav === 'nutrition' ? styles.activeNavBtn : styles.navBtn}
                onClick = {() => setActiveNav('nutrition')}>Nutrition</button>
                <button style = {activeNav === 'physiotherapy' ? styles.activeNavBtn : styles.navBtn}
                onClick= {() => setActiveNav('physiotherapy')}> Physiotherapy </button>

            </div>
        </div>
           
    )
}