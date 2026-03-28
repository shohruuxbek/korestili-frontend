import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAttendance, createAttendance, deleteAttendance } from '../api';

function Attendance({ user, onLogout }) {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    studentId: 1,
    courseId: 1,
    status: 'present',
    notes: '',
  });

  useEffect(() => {
    loadAttendance();
  }, []);

  const loadAttendance = async () => {
    try {
      const data = await getAttendance();
      setAttendance(data);
    } catch (error) {
      console.error('Davomat yuklashda xatolik:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createAttendance(formData);
      setShowModal(false);
      loadAttendance();
      resetForm();
    } catch (error) {
      alert('Xatolik yuz berdi!');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Rostdan ham o\'chirmoqchimisiz?')) {
      try {
        await deleteAttendance(id);
        loadAttendance();
      } catch (error) {
        alert('Xatolik yuz berdi!');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      studentId: 1,
      courseId: 1,
      status: 'present',
      notes: '',
    });
  };

  // Rol asosida ruxsatlar
  const canEdit = user.role === 'admin' || user.role === 'teacher';
  const canDelete = user.role === 'admin';

  const handleProfileClick = () => {
    alert(`👤 Profil ma'lumotlari:\n\nIsm: ${user.fullName || user.username}\nUsername: ${user.username}\nRol: ${user.role === 'admin' ? '👑 Administrator' : user.role === 'teacher' ? '👨🏫 O\'qituvchi' : '👨🎓 Talaba'}\nEmail: ${user.email || 'Kiritilmagan'}`);
  };

  const menuItems = [
    { path: '/', label: '📊 Dashboard', icon: '📊' },
    { path: '/students', label: '👨🎓 Talabalar', icon: '👨🎓' },
    { path: '/teachers', label: '👨🏫 O\'qituvchilar', icon: '👨🏫' },
    { path: '/courses', label: '📚 Kurslar', icon: '📚' },
    { path: '/payments', label: '💰 To\'lovlar', icon: '💰' },
    { path: '/attendance', label: '✅ Davomat', icon: '✅' },
  ];

  const presentCount = attendance.filter(a => a.status === 'present').length;
  const absentCount = attendance.filter(a => a.status === 'absent').length;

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
                <Link to={item.path}>{item.icon} {item.label}</Link>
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
          <button onClick={onLogout} className="logout-btn">🚪 Chiqish</button>
        </div>
      </aside>

      <main className="main-content">
        <div className="page-header">
          <h1>✅ Davomat Nazorati</h1>
          <p>Talabalar davomati va qatnashuvi</p>
        </div>

        <div className="stats-grid" style={{ marginBottom: '25px' }}>
          <div className="stat-card green">
            <h3>✅ Qatnashgan</h3>
            <div className="number">{presentCount}</div>
          </div>
          <div className="stat-card red">
            <h3>❌ Qatnashmagan</h3>
            <div className="number">{absentCount}</div>
          </div>
        </div>

        <div className="content-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h2>Davomat Ro'yxati ({attendance.length})</h2>
            {canEdit && (
              <button 
                className="btn btn-primary"
                onClick={() => { resetForm(); setShowModal(true); }}
              >
                ➕ Yangi Davomat Qo'shish
              </button>
            )}
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '50px' }}>Yuklanmoqda...</div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Talaba ID</th>
                    <th>Kurs ID</th>
                    <th>Sana</th>
                    <th>Holat</th>
                    <th>Izoh</th>
                    <th>Harakat</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((record, index) => (
                    <tr key={record.id}>
                      <td>{index + 1}</td>
                      <td>#{record.studentId}</td>
                      <td>#{record.courseId}</td>
                      <td>{record.date}</td>
                      <td>
                        <span className={`badge ${
                          record.status === 'present' ? 'badge-success' : 
                          record.status === 'absent' ? 'badge-danger' : 'badge-warning'
                        }`}>
                          {record.status === 'present' && '✅ Bor'}
                          {record.status === 'absent' && '❌ Yo\'q'}
                          {record.status === 'late' && '⏰ Kechikdi'}
                        </span>
                      </td>
                      <td>{record.notes || '-'}</td>
                      <td className="actions-cell">
                        {canDelete && (
                          <button 
                            className="btn btn-danger"
                            onClick={() => handleDelete(record.id)}
                          >
                            🗑️ O'chirish
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>➕ Yangi Davomat Qo'shish</h2>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Talaba ID</label>
                <input
                  type="number"
                  value={formData.studentId}
                  onChange={(e) => setFormData({...formData, studentId: parseInt(e.target.value)})}
                  min="1"
                  required
                />
              </div>

              <div className="form-group">
                <label>Kurs ID</label>
                <input
                  type="number"
                  value={formData.courseId}
                  onChange={(e) => setFormData({...formData, courseId: parseInt(e.target.value)})}
                  min="1"
                  required
                />
              </div>

              <div className="form-group">
                <label>Holat</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                >
                  <option value="present">✅ Bor</option>
                  <option value="absent">❌ Yo'q</option>
                  <option value="late">⏰ Kechikdi</option>
                </select>
              </div>

              <div className="form-group">
                <label>Izoh</label>
                <textarea
                  rows="3"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                />
              </div>

              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">
                  💾 Saqlash
                </button>
                <button 
                  type="button" 
                  className="btn btn-danger"
                  onClick={() => setShowModal(false)}
                >
                  ❌ Yopish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Attendance;
