import "./index.css";
import { useEffect, useMemo, useState } from "react";
import Sidebar from "./components/sidebar.jsx";
import {Input, Select} from './components/entryTemplate'


const initialForm = {
  age: "",
  bmi: "",
  sex: "",
  residence: "",
  family_history: "",
  smoker: "",
  diabetes: "",
  physical_activity: "",

  salt_intake: "",
  stress_score: "",
  bp_history: "",
  sleep_duration: "",
  medication: "",
};

export default function App() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  // --- Feature importance state (NEW) ---
  const [importanceMode, setImportanceMode] = useState("aggregated"); // "raw" | "aggregated"
  const [importance, setImportance] = useState([]);
  const [importanceLoading, setImportanceLoading] = useState(false);
  const [importanceError, setImportanceError] = useState("");

  // Fetch feature importance (NEW)
  useEffect(() => {
    const fetchImportance = async () => {
      try {
        setImportanceError("");
        setImportanceLoading(true);

        const res = await fetch(
          `http://127.0.0.1:8000/feature-importance?top_k=10&mode=${importanceMode}`
        );

        if (!res.ok) {
          const txt = await res.text().catch(() => "");
          throw new Error(`Importance error ${res.status}. ${txt}`);
        }

        const data = await res.json();
        setImportance(data?.items || []);
      } catch (e) {
        console.error(e);
        setImportance([]);
        setImportanceError(e.message || "Failed to load feature importance.");
      } finally {
        setImportanceLoading(false);
      }
    };

    fetchImportance();
  }, [importanceMode]);

  const canSubmit = useMemo(() => {
    return (
      form.age &&
      form.bmi &&
      form.salt_intake &&
      form.stress_score &&
      form.bp_history &&
      form.sleep_duration &&
      form.medication
    );
  }, [form]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const buildPayload = (f) => ({
    Age: Number.parseInt(f.age, 10),
    BMI: Number.parseFloat(f.bmi),

    Sex: f.sex || "Male",
    Residence: f.residence || "Urban",
    Family_History: f.family_history === "Yes" ? "Yes" : "No",
    Smoking_Status: f.smoker === "Smoker" ? "Smoker" : "Non-Smoker",
    Diabetes: f.diabetes === "Yes" ? "Yes" : "No",
    Exercise_Level: f.physical_activity || "Moderate",

    Salt_Intake: Number.parseFloat(f.salt_intake),
    Stress_Score: Number.parseFloat(f.stress_score),
    BP_History: f.bp_history,
    Sleep_Duration: Number.parseFloat(f.sleep_duration),
    Medication: f.medication,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setResult(null);

    if (!canSubmit) {
      setErrorMsg("Please fill all required fields (*).");
      return;
    }

    const payload = buildPayload(form);
    console.log("Payload to backend:", payload);

    try {
      setLoading(true);

      const response = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const text = await response.text().catch(() => "");
        throw new Error(`Server error ${response.status}. ${text}`);
      }

      const data = await response.json();
      setResult(data?.risk);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || "An error occurred while predicting risk.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-100">
      {/* Sidebar */}
     <Sidebar />

      {/* Main */}
      <main className="flex-1 p-10 overflow-y-auto">
        <header className="mb-10">
          <h2 className="text-3xl font-semibold text-slate-800">
            Hypertension Risk Assessment
          </h2>
          <p className="text-slate-600 mt-1">
            Enter patient information to predict hypertension risk.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow p-8 max-w-5xl"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Input
              name="age"
              label="Age *"
              type="number"
              value={form.age}
              onChange={handleChange}
              required
            />

            <Input
              name="bmi"
              label="BMI *"
              type="number"
              step="0.1"
              value={form.bmi}
              onChange={handleChange}
              required
            />

            <Input
              name="salt_intake"
              label="Salt Intake (g/day) *"
              type="number"
              step="0.1"
              value={form.salt_intake}
              onChange={handleChange}
              required
            />

            <Input
              name="stress_score"
              label="Stress Score (0–10) *"
              type="number"
              min="0"
              max="10"
              step="1"
              value={form.stress_score}
              onChange={handleChange}
              required
            />

            <Select
              name="bp_history"
              label="BP History *"
              value={form.bp_history}
              onChange={handleChange}
              required
            >
              <option value="">Select</option>
              <option value="Normal">Normal</option>
              <option value="Prehypertension">Prehypertension</option>
              <option value="Hypertension">Hypertension</option>
            </Select>

            <Input
              name="sleep_duration"
              label="Sleep Duration (hours/night) *"
              type="number"
              step="0.1"
              value={form.sleep_duration}
              onChange={handleChange}
              required
            />

            <Select
              name="medication"
              label="Medication *"
              value={form.medication}
              onChange={handleChange}
              required
            >
              <option value="">Select</option>
              <option value="None">None</option>
              <option value="ACE Inhibitor">ACE Inhibitor</option>
              <option value="Beta Blocker">Beta Blocker</option>
              <option value="Diuretic">Diuretic</option>
              <option value="Other">Other</option>
            </Select>

            <Select name="sex" label="Sex" value={form.sex} onChange={handleChange}>
              <option value="">Select</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </Select>

            <Select
              name="residence"
              label="Residence"
              value={form.residence}
              onChange={handleChange}
            >
              <option value="">Select</option>
              <option value="Urban">Urban</option>
              <option value="Rural">Rural</option>
            </Select>

            <Select
              name="family_history"
              label="Family History"
              value={form.family_history}
              onChange={handleChange}
            >
              <option value="">Select</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </Select>

            <Select
              name="smoker"
              label="Smoker"
              value={form.smoker}
              onChange={handleChange}
            >
              <option value="">Select</option>
              <option value="Smoker">Yes</option>
              <option value="Non-Smoker">No</option>
            </Select>

            <Select
              name="diabetes"
              label="Diabetes"
              value={form.diabetes}
              onChange={handleChange}
            >
              <option value="">Select</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </Select>

            <Select
              name="physical_activity"
              label="Physically Active"
              value={form.physical_activity}
              onChange={handleChange}
            >
              <option value="">Select</option>
              <option value="Low">Low</option>
              <option value="Moderate">Moderate</option>
              <option value="High">High</option>
            </Select>
          </div>

          {errorMsg ? <p className="mt-6 text-sm text-red-600">{errorMsg}</p> : null}

          {result !== null ? (
            <div className="mt-6 rounded-xl border p-4">
              <p className="text-slate-700">
                Predicted Hypertension Risk:{" "}
                <span className="font-semibold">{result === 1 ? "High" : "Low"}</span>
              </p>
            </div>
          ) : null}

          {/* ✅ Risk Explanation Panel (UNDER RESULT) */}
          <div className="mt-8 rounded-2xl border bg-slate-50 p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-800">
                  Risk Explanation
                </h3>
                <p className="text-sm text-slate-600">
                  Top factors the model considers important (global feature importance).
                </p>
              </div>

              <select
                value={importanceMode}
                onChange={(e) => setImportanceMode(e.target.value)}
                className="border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-purple-600"
              >
                <option value="aggregated">Aggregated</option>
                <option value="raw">Raw (One-hot)</option>
              </select>
            </div>

            {importanceError ? (
              <p className="mt-4 text-sm text-red-600">{importanceError}</p>
            ) : importanceLoading ? (
              <p className="mt-4 text-sm text-slate-500">Loading explanation…</p>
            ) : importance.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">No importance data available.</p>
            ) : (
              <div className="mt-5 space-y-3">
                {importance.map((item) => (
                  <div key={item.feature} className="flex items-center gap-4">
                    <div className="w-44 text-sm text-slate-700 truncate">
                      {item.feature}
                    </div>

                    <div className="flex-1">
                      <div className="h-3 w-full bg-white rounded-full overflow-hidden border">
                        <div
                          className="h-3 bg-gradient-to-r from-indigo-500 to-purple-700"
                          style={{ width: `${Math.round((item.pct || 0) * 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="w-14 text-right text-sm text-slate-700">
                      {Math.round((item.pct || 0) * 100)}%
                    </div>
                  </div>
                ))}
              </div>
            )}

            <p className="mt-5 text-xs text-slate-500">
              Note: This explains overall model behavior, not a patient-specific reason.
            </p>
          </div>

          <div className="mt-10 flex gap-3">
            <button
              type="submit"
              disabled={!canSubmit || loading}
              className="w-full md:w-64 py-3 bg-gradient-to-r from-[#6675F7] to-[#57007B] text-white rounded-xl font-semibold shadow hover:opacity-90 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Checking..." : "Check Risk"}
            </button>

            <button
              type="button"
              onClick={() => {
                setForm(initialForm);
                setResult(null);
                setErrorMsg("");
              }}
              className="w-full md:w-40 py-3 border rounded-xl font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Reset
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
