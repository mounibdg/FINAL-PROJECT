import React , {useState} from 'react' ; 
const MEAL_TEMPLATES = [
    {
        slot: 'Meal 1 , Breakfast (25%)',
        ratio : 0.25,
        options:[
            {
                name : 'Anabolic Oats & Eggs',
                protein : {label : 'Whole Eggs' , perUnit : 6 , unit:'eggs' , fatPerUnit: 5},
                carb: {label : 'Rolled Oats (dry)' , perGram : 0.66},
                fat : {label : 'Peanut Butter' , perGram : 0.5}, 
            
            },
            {
                name: 'Protein Pancakes & Banana' , 
                protein: {label: 'Whey Isolate' , perUnit: 25 , unit: 'scoops' , fatPerUnit: 1.5},
                carb : {label : 'Oat Flour & Banana' , perGram : 0.65},
                fat : {label : 'Almond Butter' , perGram : 0.52},
            },

        ],
    
    },
    {
        slot : 'Meal 2 , Lunch (35%)',
        ratio: 0.35,
        options:[
            {
                name : 'Chicken Breast & Basmati Rice',
                protein : {label : 'Chicken Breast (raw wt)' , perGram :0.23 , fatPerGram: 0.02},
                carb : {label : 'Basmati Rice (raw wt)' , perGram: 0.78},
                fat: {label : 'Extra Virgin Olive Oil' , perGram : 1.0},
            
            },
            {
                name:'Lean Beef & Roasted Potatoes',
                protein:{ label : 'Lean Ground Beef (95/5)' , perGram: 0.22 , fatPerGram: 0.05},
                carb : {label : 'White Potatoes (raw wt)' , perGram : 0.17},
                fat : {label : 'Avocado' , perGram : 0.15},
            },
        ],
    },
    {
        slot: 'Meal 3 , Dinner (25%)',
        ratio : 0.25,
        options:[
            {
                name: 'Grilled Chicken & Pasta',
                protein: {label : 'Chicken Breast (raw wt)' , perGram : 0.23 , fatPerGram : 0.02},
                carb : { label : 'Whole Wheat Pasta (dry)' , perGram : 0.72},
                fat : {label : 'Mixed Nuts' , perGram : 0.55},
            },
            {
                name: 'Salmon & Jasmine Rice',
                protein: { label: 'Salmon Fillet', perGram: 0.20, fatPerGram: 0.13 },
                carb: { label: 'Jasmine Rice (raw wt)', perGram: 0.78 },
                fat: { label: 'Olive Oil Drizzle', perGram: 1.0 },
            },
        ],
    },
    {
        slot: 'Meal 4 , Pre / Post-Workout (15%)',
        ratio : 0.15,
        options : [
            {
                name: 'Greek Yogurt Whey Bowl',
                protein : { label : '0% Greek Yogurt + Whey' , perGram : 0.18 , fatPerGram : 0.01},
                carb : { label : 'Cream of Rice / Rice Cakes' , perGram : 0.80 },
                fat : {label : 'Almonds / Dark Chocolate' , perGram : 0.50},
            },
            {
                name : 'Tuna & Sourdough Toast',
                protein : {label : 'Canned Tuna in Water' , perGram : 0.24 , fatPerGram : 0.01},
                carb : {label : 'Sourdough Bread' , perGram : 0.50 },
                fat : { label : 'Light Mayo / Olive oil', perGram : 0.75},
            },
        ],
    },

];

export default function Meal ({macrosResult}){
    const [mealChoices , setMealChoices] = useState ([0,0,0,0]);
    const swapMealOption = (slotIndex) => {
        setMealChoices((prev) => 
        prev.map((choice , idx) => 
        idx === slotIndex 
    ? (choice +1) % MEAL_TEMPLATES[slotIndex].options.length : choice));
    };

    const buildScaledMeal = (template , optionIndex) => {
        const meal = template.options [optionIndex];
        const targetP  = Math.round(macrosResult.protein * template.ratio);
        const targetC = Math.round (macrosResult.carbs * template.ratio);
        const targetF = Math.round (macrosResult.fats * template.ratio);

        let proteinLine = '';
        let traceFat = 0 ;

         if (meal.protein.unit){
            const units = Math.max(1 , Math.round(targetP / meal.protein.perUnit));
            proteinLine = `${units} ${meal.protein.unit}`;
            traceFat = units * meal.protein.fatPerUnit;
         }else{
            const grams = Math.round(targetP / meal.protein.perGram);
            proteinLine = `${grams}g`;
            traceFat = grams * meal.protein.fatPerGram;
         }

         const carbGrams  = Math.round (targetC / meal.carb.perGram);
         const remainingFat = Math.max(3, targetF - traceFat);
         const fatGrams = Math.round (remainingFat / meal.fat.perGram);
         const mealCals = targetP * 4 + targetC * 4 + targetF *9;

         return {
            slot : template.slot,
            name : meal.name , 
            items: [
                {label : meal.protein.label , amount : proteinLine},
                {label : meal.carb.label , amount : `${carbGrams}g`},
                {label : meal.fat.label , amount: `${fatGrams}g`},
            ],
            targetP,
            targetC, 
            targetF, 
            mealCals,
         };
    };

    return (
        <div className = "meal-plan-wrapper section-slide">
            <h3 className = "section-heading">
                Daily Meal Plan
                <span className = "badge-count"> {macrosResult.targetCals} KCAL</span>
            </h3>

            <div className="meal-grid">
                {MEAL_TEMPLATES.map((template, index) => {
                    const scaled = buildScaledMeal (template , mealChoices[index]);
                    return (
                        <div key = {index} className = "meal-card">
                            <div className = "meal-card-header">
                                <div>
                                    <div className = "meal-slot-tag">{scaled.slot}</div>
                                    <div className = "meal-name">{scaled.name}</div>
                                </div>
                                <button className="btn-swap" onClick={() => swapMealOption(index)}>SWAP</button>
                            </div>
                            <ul className="meal-items">
                                {scaled.items.map((item, i ) => (
                                    <li key={i}>
                                        <span>{item.label}</span>
                                        <strong>{item.amount}</strong>
                                    </li>
                                ))}
                            </ul>
                            <div className="meal-macro-footer">
                                <span>
                                    <strong>{scaled.mealCals}</strong>kcal
                                </span>
                                <span>
                                    P: <strong>{scaled.targetP}g</strong>
                                </span>
                                <span>
                                    C: <strong>{scaled.targetC}g</strong>
                                </span>
                                <span>
                                    F: <strong>{scaled.targetF}g</strong>
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
    
}