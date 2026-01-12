# train_model.py
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
import joblib

# Load the dataset
df = pd.read_csv("./hypertension_dataset.csv")

# Preprocessing
# Convert target to numeric
df['Has_Hypertension'] = df['Has_Hypertension'].map({'Yes': 1, 'No': 0})

# Convert categorical features to numeric using get_dummies
categorical_cols = ['BP_History', 'Medication', 'Family_History', 'Exercise_Level', 'Smoking_Status']
df = pd.get_dummies(df, columns=categorical_cols, drop_first=True)

# Features and target
X = df.drop('Has_Hypertension', axis=1)
y = df['Has_Hypertension']

# Split into train/test
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Train Random Forest model
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# Evaluate
y_pred = model.predict(X_test)
print("Accuracy:", accuracy_score(y_test, y_pred))

# Save the trained model
joblib.dump(model, "hypertension_model.pkl")
print("Model saved as 'hypertension_model.pkl'")
