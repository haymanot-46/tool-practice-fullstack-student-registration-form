import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [formData, setFormData] = useState({
    student_name: "",
    father_name: "",
    age: "",
    student_id: "",
    gender: "",
    department: "",
  });

  const [students, setStudents] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/students");
      setStudents(response.data.students);
    } catch (error) {
      console.error("Error fetching students:", error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post("http://localhost:5000/api/students", formData);
      setMessage(response.data.message);
      setMessageType("success");

      setFormData({
        student_name: "",
        father_name: "",
        age: "",
        student_id: "",
        gender: "",
        department: "",
      });

      fetchStudents();

      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      setMessage(error.response?.data?.message || "Registration failed!");
      setMessageType("error");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      try {
        await axios.delete(`http://localhost:5000/api/students/${id}`);
        setMessage("Student deleted successfully!");
        setMessageType("success");
        fetchStudents();
        setTimeout(() => setMessage(""), 3000);
      } catch (error) {
        setMessage("Error deleting student");
        setMessageType("error");
      }
    }
  };

  return (
    <div className="App">
      <div className="container">
        <div className="header">
          <h1>📚 Student Registration System</h1>
          <p>Full Stack App - React + Node.js + MySQL</p>
        </div>

        {message && <div className={`message ${messageType}`}>{message}</div>}

        <div className="form-container">
          <h2>Register New Student</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Student Name *</label>
              <input
                type="text"
                name="student_name"
                value={formData.student_name}
                onChange={handleChange}
                required
                placeholder="Enter student name"
              />
            </div>

            <div className="form-group">
              <label>Father's Name *</label>
              <input
                type="text"
                name="father_name"
                value={formData.father_name}
                onChange={handleChange}
                required
                placeholder="Enter father's name"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Age *</label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  required
                  placeholder="Age"
                />
              </div>

              <div className="form-group">
                <label>Student ID *</label>
                <input
                  type="text"
                  name="student_id"
                  value={formData.student_id}
                  onChange={handleChange}
                  required
                  placeholder="e.g., STU001"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Gender *</label>
                <select name="gender" value={formData.gender} onChange={handleChange} required>
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Department *</label>
                <select name="department" value={formData.department} onChange={handleChange} required>
                  <option value="">Select Department</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Business Administration">Business Administration</option>
                  <option value="Electrical Engineering">Electrical Engineering</option>
                  <option value="Mechanical Engineering">Mechanical Engineering</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? "Registering..." : "Register Student"}
            </button>
          </form>
        </div>

        <div className="students-list">
          <h2>Registered Students ({students.length})</h2>
          {students.length === 0 ? (
            <p className="no-students">No students registered yet.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Student Name</th>
                    <th>Father's Name</th>
                    <th>Age</th>
                    <th>Student ID</th>
                    <th>Gender</th>
                    <th>Department</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id}>
                      <td>{student.id}</td>
                      <td>{student.student_name}</td>
                      <td>{student.father_name}</td>
                      <td>{student.age}</td>
                      <td>{student.student_id}</td>
                      <td>{student.gender}</td>
                      <td>{student.department}</td>
                      <td>
                        <button className="btn-delete" onClick={() => handleDelete(student.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
