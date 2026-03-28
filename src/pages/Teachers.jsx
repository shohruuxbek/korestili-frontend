import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getTeachers, createTeacher, updateTeacher, deleteTeacher } from '../api';

function Teachers({ user, onLogout }) {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    specialization: '',
    experience: 0,
    status: 'active',
    notes: '',
  });

  useEffect(() => {
    loadTeachers();
  }, []);

  const loadTeachers = async () => {
    try {
      const data = await getTeachers();
      setTeachers(data);
    } catch (error) {
      console.error('O\'qituvchilar yuklashda xatolik:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTeacher) {
        await updateTeacher(editingTeacher.id, formData);
      } else {
        await createTeacher(formData);
      }
      setShowModal(false);
      loadTeachers();
      resetForm();
    } catch (error) {
      alert('Xatolik yuz berdi!');
    }
  };

  const handleEdit = (teacher) => {
    setEditingTeacher(teacher);
    setFormData({
      firstName: teacher.firstName,
      lastName: teacher.lastName,
      phone: teacher.phone,
      email: teacher.email,
      specialization: teacher.specialization,
      experience: teacher.experience,
      status: teacher.status,
      notes: teacher.notes || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Rostdan ham o\'chirmoqchimisiz?')) {
      try {
        await deleteTeacher(id);
        loadTeachers();
      } catch (error) {
        alert('Xatolik yuz berdi!');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      phone: '',
      email: '',
      specialization: '',
      experience: 0,
      status: 'active',
      notes: '',
    });
    setEditingTeacher(null);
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
          <h1>👨🏫 O'qituvchilar Boshqaruvi</h1>
          <p>Barcha o'qituvchilar ro'yxati va ma'lumotlari</p>
        </div>

        <div className="content-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h2>O'qituvchilar Ro'yxati ({teachers.length})</h2>
            {canEdit && (
              <button 
                className="btn btn-primary"
                onClick={() => { resetForm(); setShowModal(true); }}
              >
                ➕ Yangi O'qituvchi Qo'shish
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
                    <th>Ism Familiya</th>
                    <th>Telefon</th>
                    <th>Email</th>
                    <th>Spetsializatsiya</th>
                    <th>Tajriba</th>
                    <th>Holat</th>
                    <th>Harakat</th>
                  </tr>
                </thead>
                <tbody>
                  {teachers.map((teacher, index) => (
                    <tr key={teacher.id}>
                      <td>{index + 1}</td>
                      <td>{teacher.firstName} {teacher.lastName}</td>
                      <td>{teacher.phone}</td>
                      <td>{teacher.email}</td>
                      <td>{teacher.specialization}</td>
                      <td>{teacher.experience} yil</td>
                      <td>
                        <span className={`badge ${
                          teacher.status === 'active' ? 'badge-success' : 'badge-danger'
                        }`}>
                          {teacher.status === 'active' ? '✅ Faol' : '❌ Nofaol'}
                        </span>
                      </td>
                      <td className="actions-cell">
                        {canEdit && (
                          <button 
                            className="btn btn-warning"
                            onClick={() => handleEdit(teacher)}
                          >
                            ✏️ Tahrirlash
                          </button>
                        )}
                        {canDelete && (
                          <button 
                            className="btn btn-danger"
                            onClick={() => handleDelete(teacher.id)}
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
              <h2>{editingTeacher ? '✏️ O\'qituvchini Tahrirlash' : '➕ Yangi O\'qituvchi Qo\'shish'}</h2>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Ism</label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Familiya</label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Telefon</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Spetsializatsiya</label>
                <input
                  type="text"
                  value={formData.specialization}
                  onChange={(e) => setFormData({...formData, specialization: e.target.value})}
                  placeholder="Masalan: Matematika, Fizika, Ingliz tili"
                  required
                />
              </div>

              <div className="form-group">
                <label>Tajriba (yil)</label>
                <input
                  type="number"
                  value={formData.experience}
                  onChange={(e) => setFormData({...formData, experience: parseInt(e.target.value)})}
                  min="0"
                  required
                />
              </div>

              <div className="form-group">
                <label>Holat</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                >
                  <option value="active">✅ Faol</option>
                  <option value="inactive">❌ Nofaol</option>
                </select>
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

export default Teachers;
