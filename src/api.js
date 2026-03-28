import axios from 'axios';

const API_URL = 'http://localhost:3000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auth
export const login = async (username, password) => {
  const response = await api.post('/auth/login', { username, password });
  return response.data;
};

export const register = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};

export const getUsers = async () => {
  const response = await api.get('/auth/users');
  return response.data;
};

export const initDemoUsers = async () => {
  const response = await api.post('/auth/init-demo');
  return response.data;
};

// Students
export const getStudents = async () => {
  const response = await api.get('/students');
  return response.data;
};

export const createStudent = async (student) => {
  const response = await api.post('/students', student);
  return response.data;
};

export const updateStudent = async (id, student) => {
  const response = await api.put(`/students/${id}`, student);
  return response.data;
};

export const deleteStudent = async (id) => {
  const response = await api.delete(`/students/${id}`);
  return response.data;
};

// Teachers
export const getTeachers = async () => {
  const response = await api.get('/teachers');
  return response.data;
};

export const createTeacher = async (teacher) => {
  const response = await api.post('/teachers', teacher);
  return response.data;
};

export const updateTeacher = async (id, teacher) => {
  const response = await api.put(`/teachers/${id}`, teacher);
  return response.data;
};

export const deleteTeacher = async (id) => {
  const response = await api.delete(`/teachers/${id}`);
  return response.data;
};

// Courses
export const getCourses = async () => {
  const response = await api.get('/courses');
  return response.data;
};

export const createCourse = async (course) => {
  const response = await api.post('/courses', course);
  return response.data;
};

export const updateCourse = async (id, course) => {
  const response = await api.put(`/courses/${id}`, course);
  return response.data;
};

export const deleteCourse = async (id) => {
  const response = await api.delete(`/courses/${id}`);
  return response.data;
};

// Payments
export const getPayments = async () => {
  const response = await api.get('/payments');
  return response.data;
};

export const createPayment = async (payment) => {
  const response = await api.post('/payments', payment);
  return response.data;
};

export const updatePayment = async (id, payment) => {
  const response = await api.put(`/payments/${id}`, payment);
  return response.data;
};

export const deletePayment = async (id) => {
  const response = await api.delete(`/payments/${id}`);
  return response.data;
};

// Attendance
export const getAttendance = async () => {
  const response = await api.get('/attendance');
  return response.data;
};

export const createAttendance = async (attendance) => {
  const response = await api.post('/attendance', attendance);
  return response.data;
};

export const deleteAttendance = async (id) => {
  const response = await api.delete(`/attendance/${id}`);
  return response.data;
};
