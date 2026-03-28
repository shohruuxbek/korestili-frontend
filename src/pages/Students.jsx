import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getStudents, createStudent, updateStudent, deleteStudent } from '../api';

function Students({ user, onLogout }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    groupId: 1,
    courseName: '',
    status: 'active',
    notes: '',
  });

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      const data = await getStudents();
      setStudents(data);
    } catch (error) {
      console.error('Talabalar yuklashda xatolik:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingStudent) {
        await updateStudent(editingStudent.id, formData);
      } else {
        await createStudent(formData);
      }
      setShowModal(false);
      loadStudents();
      resetForm();
    } catch (error) {
      alert('Xatolik yuz berdi!');
    }
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setFormData({
      firstName: student.firstName,
      lastName: student.lastName,
      phone: student.phone,
      email: student.email,
      groupId: student.groupId,
      courseName: student.courseName,
      status: student.status,
      notes: student.notes || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Rostdan ham o\'chirmoqchimisiz?')) {
      try {
        await deleteStudent(id);
        loadStudents();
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
      groupId: 1,
      courseName: '',
      status: 'active',
      notes: '',
    });
    setEditingStudent(null);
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
          <h1>👨🎓 Talabalar Boshqaruvi</h1>
          <p>Barcha talabalar ro'yxati va ma'lumotlari</p>
        </div>

        <div className="content-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h2>Talabalar Ro'yxati ({students.length})</h2>
            {canEdit && (
              <button 
                className="btn btn-primary"
                onClick={() => { resetForm(); setShowModal(true); }}
              >
                ➕ Yangi Talaba Qo'shish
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
                    <th>Kurs</th>
                    <th>Holat</th>
                    <th>Harakat</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student, index) => (
                    <tr key={student.id}>
                      <td>{index + 1}</td>
                      <td>{student.firstName} {student.lastName}</td>
                      <td>{student.phone}</td>
                      <td>{student.email}</td>
                      <td>{student.courseName}</td>
                      <td>
                        <span className={`badge ${
                          student.status === 'active' ? 'badge-success' : 'badge-danger'
                        }`}>
                          {student.status === 'active' ? '✅ Faol' : '❌ Nofaol'}
                        </span>
                      </td>
                      <td className="actions-cell">
                        {canEdit && (
                          <button 
                            className="btn btn-warning"
                            onClick={() => handleEdit(student)}
                          >
                            ✏️ Tahrirlash
                          </button>
                        )}
                        {canDelete && (
                          <button 
                            className="btn btn-danger"
                            onClick={() => handleDelete(student.id)}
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
              <h2>{editingStudent ? '✏️ Talabani Tahrirlash' : '➕ Yangi Talaba Qo\'shish'}</h2>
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
                <label>Kurs</label>
                <input
                  type="text"
                  value={formData.courseName}
                  onChange={(e) => setFormData({...formData, courseName: e.target.value})}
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

export default Students;
