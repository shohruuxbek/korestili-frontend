import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCourses, createCourse, updateCourse, deleteCourse } from '../api';

function Courses({ user, onLogout }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    duration: 0,
    price: 0,
    status: 'active',
    teacherId: null,
    schedule: '',
  });

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const data = await getCourses();
      setCourses(data);
    } catch (error) {
      console.error('Kurslar yuklashda xatolik:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCourse) {
        await updateCourse(editingCourse.id, formData);
      } else {
        await createCourse(formData);
      }
      setShowModal(false);
      loadCourses();
      resetForm();
    } catch (error) {
      alert('Xatolik yuz berdi!');
    }
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setFormData({
      name: course.name,
      description: course.description,
      duration: course.duration,
      price: course.price,
      status: course.status,
      teacherId: course.teacherId,
      schedule: course.schedule || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Rostdan ham o\'chirmoqchimisiz?')) {
      try {
        await deleteCourse(id);
        loadCourses();
      } catch (error) {
        alert('Xatolik yuz berdi!');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      duration: 0,
      price: 0,
      status: 'active',
      teacherId: null,
      schedule: '',
    });
    setEditingCourse(null);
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
          <h1>📚 Kurslar Boshqaruvi</h1>
          <p>Barcha kurslar ro'yxati va ma'lumotlari</p>
        </div>

        <div className="content-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h2>Kurslar Ro'yxati ({courses.length})</h2>
            {canEdit && (
              <button 
                className="btn btn-primary"
                onClick={() => { resetForm(); setShowModal(true); }}
              >
                ➕ Yangi Kurs Qo'shish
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
                    <th>Kurs Nomi</th>
                    <th>Tavsif</th>
                    <th>Davomiylik</th>
                    <th>Narx</th>
                    <th>Holat</th>
                    <th>Harakat</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((course, index) => (
                    <tr key={course.id}>
                      <td>{index + 1}</td>
                      <td><strong>{course.name}</strong></td>
                      <td>{course.description}</td>
                      <td>{course.duration} soat</td>
                      <td>${course.price}</td>
                      <td>
                        <span className={`badge ${
                          course.status === 'active' ? 'badge-success' : 'badge-danger'
                        }`}>
                          {course.status === 'active' ? '✅ Faol' : '❌ Nofaol'}
                        </span>
                      </td>
                      <td className="actions-cell">
                        {canEdit && (
                          <button 
                            className="btn btn-warning"
                            onClick={() => handleEdit(course)}
                          >
                            ✏️ Tahrirlash
                          </button>
                        )}
                        {canDelete && (
                          <button 
                            className="btn btn-danger"
                            onClick={() => handleDelete(course.id)}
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
              <h2>{editingCourse ? '✏️ Kursni Tahrirlash' : '➕ Yangi Kurs Qo\'shish'}</h2>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Kurs nomi</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Masalan: Ingliz tili, Matematika"
                  required
                />
              </div>

              <div className="form-group">
                <label>Tavsif</label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Davomiylik (soat)</label>
                <input
                  type="number"
                  value={formData.duration}
                  onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value)})}
                  min="1"
                  required
                />
              </div>

              <div className="form-group">
                <label>Narx ($)</label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: parseInt(e.target.value)})}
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

              <div className="form-group">
                <label>Jadval</label>
                <input
                  type="text"
                  value={formData.schedule}
                  onChange={(e) => setFormData({...formData, schedule: e.target.value})}
                  placeholder="Masalan: Dushanba-Chorshanba-Juma, 18:00"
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

export default Courses;
