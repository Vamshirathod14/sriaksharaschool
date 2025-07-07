import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import UploadStudent from './pages/UploadStudent';
import BonafideGenerator from './pages/BonafideGenerator';

function App() {
  return (
 <Router>
  <div className="app-container">
    <nav>
      <Link to="/">📤 Upload Students</Link>
      <Link to="/generate">📄 Generate Bonafide</Link>
    </nav>

    <Routes>
      <Route path="/" element={<UploadStudent />} />
      <Route path="/generate" element={<BonafideGenerator />} />
    </Routes>
  </div>
</Router>

  );
}

export default App;
