import React, { useState } from 'react';
import { login, initDemoUsers } from '../api';

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Trim whitespace from inputs
      const trimmedUsername = username.trim();
      const trimmedPassword = password.trim();
      
      const result = await login(trimmedUsername, trimmedPassword);
      console.log('Login result:', result);
      
      if (result.message) {
        setError(result.message);
      } else if (result.user) {
        onLogin(result.user);
      } else {
        setError('Noto\'g\'ri login yoki parol');
      }
    } catch (err) {
      console.error('Login error:', err);
      if (err.response) {
        setError(err.response.data?.message || 'Serverda xatolik yuz berdi');
      } else {
        setError('Server bilan bog\'lanishda xatolik. Backend ishlaganligini tekshiring.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInitDemo = async () => {
    try {
      await initDemoUsers();
      alert('Demo foydalanuvchilar yaratildi!\n\nAdmin: admin / admin123\nTeacher: teacher1 / teacher1\nStudent: student1 / student123');
    } catch (err) {
      alert('Xatolik yuz berdi');
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-header">
          <div className="login-emblem">
            <img src="/image/photo_2025-04-28_22-08-41.jpg" alt="SEON AKADEMIY Logo" />
          </div>
          <h1>SEON AKADEMIY</h1>
          <p>Boshqaruv Tizimi</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Foydalanuvchi nomi</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username kiriting"
              required
            />
          </div>

          <div className="form-group">
            <label>Parol</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Parolni kiriting"
              required
            />
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Kirilmoqda...' : 'Kirish'}
          </button>
        </form>

        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <button
            onClick={handleInitDemo}
            className="btn btn-warning"
            style={{ width: '100%' }}
          >
            🎯 Demo foydalanuvchilarni yaratish
          </button>
        </div>

        <div style={{ marginTop: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '8px' }}>
          <p style={{ fontSize: '13px', fontWeight: '600', marginBottom: '10px' }}>📋 Demo accountlar:</p>
          <p style={{ fontSize: '12px', color: '#555' }}>👑 Admin: admin / admin123</p>
          <p style={{ fontSize: '12px', color: '#555' }}>👨🏫 Teacher: teacher1 / teacher123</p>
          <p style={{ fontSize: '12px', color: '#555' }}>👨🎓 Student: student1 / student123</p>
        </div>
      </div>
    </div>
  );
}

export default Login;
