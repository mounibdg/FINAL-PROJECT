import React , {useState} from 'react';
const ML_API_URL = "http://127.0.0.1:5000";

export default function PhysioSearch({activeMuscle}){
    const [question , setQuestion] = useState('');
    const [results , setResults] = useState([]);
    const [loading , setLoading] = useState(false);
    const [error , setError] = useState('');

    const handleAsk = async(e) => {
        e.preventDefault();
        if (!question.trim()) return ;

        setLoading(true);
        setError('');
        setResults([]);

        try {
            const res = await fetch(`${ML_API_URL}/ask_physio`, {
                method : 'POST',
                headers : {'Content-Type' : 'application/json'},
                body : JSON.stringify({question}),
            });

            const data = await res.json();

            if (!res.ok){
                setError(data.error || 'Something went wrong.');
            }else if (data.results.length === 0){
                setError('No close match found . try different keywords!' );
            }else {
                setResults(data.results);
            }

        }catch(err){
            setError("Cannot connect to Physio AI server. Run pu ml_physio_api first!");
        }finally{
            setLoading(false);
        }
    };
    return (
        <div className="calc-card" style={{marginTop:'24px'}}>
            <form onSubmit={handleAsk} className="form-stack" action="">
                <h2 className='section-heading'>Ask Physio AI</h2>
                <input type="text"
                className='form-input'
                placeholder={`e.g. How do i rehab ${activeMuscle} tendonitis?`}
                value ={question}
                onChange={(e) => setQuestion(e.target.value)}
                />
                <button type="submit" className="btn-primary" disabled={loading}>
                    {loading ? 'Searching 143k Q&As...' : 'Search Physio Evidence'}
                </button>
                
                </form> 
                {error && <p className='error-text' style={{marginTop : '12px'}}>{error}</p>}

                {results.length > 0 && (
                    <div style={{marginTop : '18px' , display:'flex' , flexDirection:'column' , gap: '12px'}}>
                        {results.map((item, idx) => (
                            <div key={idx} className="result-box" style={{ textAlign: 'left' }}>
                                <div style={{display : 'flex' , justifyContent : 'space-between' , fontSize: '12px' , opacity : 0.8 , marginBottom : '6px'}}>
                                    <span><strong>{item.category}</strong> , {item.type}</span>
                                    <span>Match : <strong>{item.confidence}%</strong></span>

                                </div>
                                <p style={{ fontWeight: 'bold', marginBottom: '8px' }}>Q: {item.matched_question}</p>
                                <p style={{ lineHeight: '1.5', fontWeight: 'normal' }}>{item.answer}</p>
                            </div>
                        ))}
                    </div>
                )}
                </div>
    );
}