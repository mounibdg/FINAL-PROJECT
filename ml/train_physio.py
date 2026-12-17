import os 
import joblib
import pandas as pd 
from sklearn.feature_extraction.text import TfidfVectorizer

print("Loading ml/physio_qa.csv...")
df = pd.read_csv(
    "ml/physio_qa.csv",
    usecols=["question_en" , "answer_en" , "disease_category_en" , "question_type_en"]
)

df= df.dropna(subset = ["question_en" , "answer_en"])
df = df.drop_duplicates(subset=["question_en"]).reset_index(drop=True)
print(f"Cleaned dataset ready: {len(df)} unique English Q&As")

print("Training TF-IDF vectorizer...")
vectorizer = TfidfVectorizer(
    stop_words="english",
    max_features=30000,
    ngram_range=(1,2)
)

tfidf_matrix = vectorizer.fit_transform(df["question_en"].astype(str))

os.makedirs("ml/models" , exist_ok=True)
joblib.dump(
    {
        "vectorizer" : vectorizer,
        "matrix" : tfidf_matrix,
        "questions" : df["question_en"].astype(str).tolist(),
        "answers" : df["answer_en"].astype(str).tolist(),
        "categories" : df["disease_category_en"].fillna("General Physiotherapy").astype(str).tolist(),
        "types": df["question_type_en"].fillna("Rehab Info").astype(str).tolist(),

    },
    "ml/models/physio_qa_model.pkl"

)
print("Model saved to ml/models/physio_qa_model.pkl successfully!")