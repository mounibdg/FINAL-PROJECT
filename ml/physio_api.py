from flask import Flask, request , jsonify
from flask_cors import CORS 
import joblib
from sklearn.metrics.pairwise import cosine_similarity

app = Flask(__name__)
CORS(app)

print("Loading physiotherapy model...")
bundle = joblib.load("ml/models/physio_qa_model.pkl")
vectorizer = bundle["vectorizer"]
tfidf_matrix = bundle["matrix"]
questions = bundle["questions"]
answers = bundle["answers"]
categories = bundle["categories"]
types = bundle["types"]
print("Model loaded and ready!")

@app.route("/ask_physio" , methods=["POST"])
def ask_physio():
    data = request.get_json() or {}
    user_query = data.get("question" , "").strip()
    if not user_query:
        return jsonify({"error" : "Please enter a physiotherapy question."}), 400
    query_vec = vectorizer.transform([user_query])
    similarities = cosine_similarity(query_vec , tfidf_matrix).flatten()

    top_indices = similarities.argsort()[-3:][::-1]

    results = []
    for idx in top_indices:
        score = float(similarities[idx])
        if score > 0.1:
            results.append({
                "matched_question" : questions[idx],
                "answer" : answers[idx],
                "category" : categories[idx],
                "type" : types[idx],
                "confidence" : round(score * 100 , 1)
            })
    return jsonify({"results" : results})

if __name__ == "__main__":
    app.run(host="127.0.0.1" , port=5000 , debug=True)