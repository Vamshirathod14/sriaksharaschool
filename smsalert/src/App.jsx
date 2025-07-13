import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import BulkSMS from './components/BulkSMS';
import ClassSMS from './components/ClassSMS';
import StudentForm from './components/StudentForm';
import './styles.css';

function App() {
  return (
    <Router>
      <div className="app-container">
        <nav>
          <ul>
            <li><Link to="/">Add Student</Link></li>
            <li><Link to="/bulk-sms">Bulk SMS</Link></li>
            <li><Link to="/class-sms">Class SMS</Link></li>
          </ul>
        </nav>

        <Routes>
          <Route path="/" element={<StudentForm />} />
          <Route path="/bulk-sms" element={<BulkSMS />} />
          <Route path="/class-sms" element={<ClassSMS />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;