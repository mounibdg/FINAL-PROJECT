import os 
from datasets import load_dataset

print("Downloading dataset from Hugging Face...")

ds = load_dataset("serhanayberkkilic/physiotherapy-evidence-qa", split="train")
df = ds.to_pandas()

print("Total rows:" , len(df))

print("columns:" , df.columns.tolist())

print("\nSample row:")
print(df.iloc[0])

os.makedirs("ml" , exist_ok=True)

df.to_csv("ml/physio_qa.csv" ,index=False)

print("\nSaved ml/physio_qa.csv successfully!")