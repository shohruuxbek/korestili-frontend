import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getPayments, createPayment, updatePayment, deletePayment } from '../api';

function Payments({ user, onLogout }) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [formData, setFormData] = useState({
    studentId: 1,
    amount: 0,
    status: 'pending',
    courseId: 1,
    notes: '',
  });

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async () => {
    try {
      const data = await getPayments();
      setPayments(data);
    } catch (error) {
      console.error('To\'lovlar yuklashda xatolik:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingPayment) {
        await updatePayment(editingPayment.id, formData);
      } else {
        await createPayment(formData);
      }
      setShowModal(false);
      loadPayments();
      resetForm();
    } catch (error) {
      alert('Xatolik yuz berdi!');
    }
  };

  const handleEdit = (payment) => {
    setEditingPayment(payment);
    setFormData({
      studentId: payment.studentId,
      amount: payment.amount,
      status: payment.status,
      courseId: payment.courseId,
      notes: payment.notes || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Rostdan ham o\'chirmoqchimisiz?')) {
      try {
        await deletePayment(id);
        loadPayments();
      } catch (error) {
        alert('Xatolik yuz berdi!');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      studentId: 1,
      amount: 0,
      status: 'pending',
      courseId: 1,
      notes: '',
    });
    setEditingPayment(null);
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

  const totalRevenue = payments
    .filter(p => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);

  const pendingAmount = payments
    .filter(p => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0);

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
          <h1>💰 To'lovlar Boshqaruvi</h1>
          <p>Barcha to'lovlar va moliyaviy ma'lumotlar</p>
        </div>

        <div className="stats-grid" style={{ marginBottom: '25px' }}>
          <div className="stat-card green">
            <h3>✅ To'langan</h3>
            <div className="number">${totalRevenue.toLocaleString()}</div>
          </div>
          <div className="stat-card orange">
            <h3>⏳ Kutayotgan</h3>
            <div className="number">${pendingAmount.toLocaleString()}</div>
          </div>
        </div>

        <div className="content-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h2>To'lovlar Ro'yxati ({payments.length})</h2>
            {canEdit && (
              <button 
                className="btn btn-primary"
                onClick={() => { resetForm(); setShowModal(true); }}
              >
                ➕ Yangi To'lov Qo'shish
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
                    <th>Summa</th>
                    <th>Sana</th>
                    <th>Holat</th>
                    <th>Harakat</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment, index) => (
                    <tr key={payment.id}>
                      <td>{index + 1}</td>
                      <td>#{payment.studentId}</td>
                      <td>#{payment.courseId}</td>
                      <td><strong>${payment.amount}</strong></td>
                      <td>{payment.paymentDate}</td>
                      <td>
                        <span className={`badge ${
                          payment.status === 'paid' ? 'badge-success' : 
                          payment.status === 'pending' ? 'badge-warning' : 'badge-danger'
                        }`}>
                          {payment.status === 'paid' && '✅ To\'langan'}
                          {payment.status === 'pending' && '⏳ Kutayotgan'}
                          {payment.status === 'cancelled' && '❌ Bekor qilingan'}
                        </span>
                      </td>
                      <td className="actions-cell">
                        {canEdit && (
                          <button 
                            className="btn btn-warning"
                            onClick={() => handleEdit(payment)}
                          >
                            ✏️ Tahrirlash
                          </button>
                        )}
                        {canDelete && (
                          <button 
                            className="btn btn-danger"
                            onClick={() => handleDelete(payment.id)}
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
              <h2>{editingPayment ? '✏️ To\'lovni Tahrirlash' : '➕ Yangi To\'lov Qo\'shish'}</h2>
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
                <label>Summa ($)</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: parseInt(e.target.value)})}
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
                  <option value="pending">⏳ Kutayotgan</option>
                  <option value="paid">✅ To'langan</option>
                  <option value="cancelled">❌ Bekor qilingan</option>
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

export default Payments;
