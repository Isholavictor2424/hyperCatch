function Sidebar() {
    return(
         <aside className="w-72 bg-gradient-to-b from-indigo-700 to-purple-900 text-white p-6 hidden md:flex flex-col">
        <h1 className="text-2xl font-bold">HyperTrack</h1>
        <p className="text-indigo-200 text-sm mt-1">Hypertension Risk System</p>

        <div className="mt-12 space-y-4 text-sm">
          <p className="opacity-80">🏥 Health Dashboard</p>
          <p className="opacity-80">🧠 Risk Prediction</p>
          <p className="opacity-80">📊 Patient Data</p>
        </div>

        <div className="mt-auto text-xs text-indigo-200">
          Powered by Machine Learning
        </div>
      </aside>
    )
}

export default Sidebar;