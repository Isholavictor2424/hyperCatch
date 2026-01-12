import pandas as pd

# Load CSV from same folder
df = pd.read_csv("./hypertension_dataset.csv")

# See the first 5 rows
print(df.head())

# Check columns
print("\nColumns:", df.columns)
