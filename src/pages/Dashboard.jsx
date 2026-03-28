import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getStudents, getTeachers, getCourses, getPayments } from '../api';

function Dashboard({ user, onLogout }) {
  const location = useLocation();
  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    courses: 0,
    revenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [students, teachers, courses, payments] = await Promise.all([
        getStudents(),
        getTeachers(),
        getCourses(),
        getPayments(),
      ]);

      const totalRevenue = payments
        .filter(p => p.status === 'paid')
        .reduce((sum, p) => sum + p.amount, 0);

      setStats({
        students: students.length,
        teachers: teachers.length,
        courses: courses.length,
        revenue: totalRevenue,
      });
    } catch (error) {
      console.error('Stats yuklashda xatolik:', error);
    } finally {
      setLoading(false);
    }
  };

  const menuItems = [
    { path: '/', label: '📊 Dashboard', icon: '📊' },
    { path: '/students', label: '👨🎓 Talabalar', icon: '👨🎓' },
    { path: '/teachers', label: '👨🏫 O\'qituvchilar', icon: '👨🏫' },
    { path: '/courses', label: '📚 Kurslar', icon: '📚' },
    { path: '/payments', label: '💰 To\'lovlar', icon: '💰' },
    { path: '/attendance', label: '✅ Davomat', icon: '✅' },
  ];

  // Rol asosida ko'rsatish
  const canEdit = user.role === 'admin' || user.role === 'teacher';
  const canDelete = user.role === 'admin';

  const handleProfileClick = () => {
    alert(`👤 Profil ma'lumotlari:\n\nIsm: ${user.fullName || user.username}\nUsername: ${user.username}\nRol: ${user.role === 'admin' ? '👑 Administrator' : user.role === 'teacher' ? '👨🏫 O\'qituvchi' : '👨🎓 Talaba'}\nEmail: ${user.email || 'Kiritilmagan'}`);
  };

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <img src="/image/photo_2025-04-28_22-08-41.jpg" alt="SEON AKADEMIY Logo" />
          </div>
          <h2>SEON AKADEMIY</h2>
        </div>

        <nav className="sidebar-nav">
          <ul>
            {menuItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={location.pathname === item.path ? 'active' : ''}
                >
                  <span className="icon">{item.icon}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="user-info">
          <p><strong>👤 {user.fullName || user.username}</strong></p>
          <p style={{ fontSize: '12px', opacity: 0.8 }}>
            {user.role === 'admin' && '👑 Administrator'}
            {user.role === 'teacher' && '👨🏫 O\'qituvchi'}
            {user.role === 'student' && '👨🎓 Talaba'}
          </p>
          <button onClick={handleProfileClick} className="profile-btn" style={{ 
            width: '100%', 
            padding: '8px', 
            marginBottom: '8px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: '600'
          }}>
            👤 Profil
          </button>
          <button onClick={onLogout} className="logout-btn">
            🚪 Chiqish
          </button>
        </div>
      </aside>

      <main className="main-content">
        <div className="page-header">
          <h1>📊 Dashboard - Umumiy Statistika</h1>
          <p>Xush kelibsiz, {user.fullName || user.username}!</p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <p>Yuklanmoqda...</p>
          </div>
        ) : (
          <div className="stats-grid">
            <div className="stat-card blue">
              <h3>👨🎓 Talabalar</h3>
              <div className="number">{stats.students}</div>
            </div>
            <div className="stat-card green">
              <h3>👨🏫 O'qituvchilar</h3>
              <div className="number">{stats.teachers}</div>
            </div>
            <div className="stat-card orange">
              <h3>📚 Kurslar</h3>
              <div className="number">{stats.courses}</div>
            </div>
            <div className="stat-card red">
              <h3>💰 Daromad</h3>
              <div className="number">${stats.revenue.toLocaleString()}</div>
            </div>
          </div>
        )}

        <div className="content-card">
          <h2 style={{ marginBottom: '20px', color: '#ffffff' }}>📈 Tezkor Ma'lumot</h2>
          <div style={{ display: 'grid', gap: '15px' }}>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '12px', boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
                <div style={{ fontSize: '40px' }}>🎯</div>
                <div>
                  <strong style={{ color: '#ffffff', fontSize: '18px' }}>Tizim imkoniyatlari:</strong>
                </div>
              </div>
              <ul style={{ marginTop: '10px', paddingLeft: '20px', lineHeight: '2', color: '#f0f0f0', fontSize: '14px' }}>
                <li>Talabalar va o'qituvchilarni boshqarish</li>
                <li>Kurslar va to'lovlarni kuzatish</li>
                <li>Davomatni yuritish</li>
                <li>Reyting tizimi</li>
                <li>Real-time statistika</li>
                <li>Rol asosida ruxsatlar (Admin/Teacher/Student)</li>
              </ul>
            </div>
            
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', borderRadius: '12px', boxShadow: '0 4px 15px rgba(245, 87, 108, 0.4)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
                <div style={{ fontSize: '40px' }}>⭐</div>
                <div>
                  <strong style={{ color: '#ffffff', fontSize: '18px' }}>SEON AKADEMIY afzalliklari:</strong>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                <div style={{ background: 'rgba(255,255,255,0.2)', padding: '12px', borderRadius: '8px' }}>
                  <div style={{ fontSize: '24px', marginBottom: '5px' }}>🚀</div>
                  <div style={{ color: '#ffffff', fontSize: '13px', fontWeight: '600' }}>Tez va qulay</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.2)', padding: '12px', borderRadius: '8px' }}>
                  <div style={{ fontSize: '24px', marginBottom: '5px' }}>🔒</div>
                  <div style={{ color: '#ffffff', fontSize: '13px', fontWeight: '600' }}>Xavfsiz tizim</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.2)', padding: '12px', borderRadius: '8px' }}>
                  <div style={{ fontSize: '24px', marginBottom: '5px' }}>📱</div>
                  <div style={{ color: '#ffffff', fontSize: '13px', fontWeight: '600' }}>Moslashuvchan</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.2)', padding: '12px', borderRadius: '8px' }}>
                  <div style={{ fontSize: '24px', marginBottom: '5px' }}>💡</div>
                  <div style={{ color: '#ffffff', fontSize: '13px', fontWeight: '600' }}>Zamonaviy</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
