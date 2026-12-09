
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Patients.css";

const API_URL = "http://localhost:5175/api";

function Patients() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [patients, setPatients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingPatientId, setEditingPatientId] = useState(null);

  const [newPatient, setNewPatient] = useState({
    name: "",
    age: "",
    gender: "",
    phone: "",
    email: "",
    address: "",
    bloodGroup: "",
  });

  // Load all patients
  useEffect(() => {
    fetch(`${API_URL}/patients`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch patients");
        }
        return response.json();
      })
      .then((data) => {
        setPatients(data);
      })
      .catch((error) => {
        console.error("Error fetching patients:", error);
      });
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setNewPatient((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Add / Update patient
  const handleAddPatient = async (e) => {
    e.preventDefault();

    if (
      !newPatient.name ||
      !newPatient.age ||
      !newPatient.gender ||
      !newPatient.phone ||
      !newPatient.bloodGroup
    ) {
      alert("Please fill all required patient details.");
      return;
    }

    try {
      let response;

      if (editingPatientId) {
        // UPDATE PATIENT
        response = await fetch(
          `${API_URL}/patients/${editingPatientId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(newPatient),
          }
        );
      } else {
        // ADD NEW PATIENT
        response = await fetch(`${API_URL}/patients`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(newPatient),
        });
      }

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Backend error:", response.status, errorText);
        throw new Error(
          `Failed to save patient. Status: ${response.status}`
        );
      }

      const savedPatient = await response.json();

      if (editingPatientId) {
        setPatients((prevPatients) =>
          prevPatients.map((patient) =>
            patient.id === editingPatientId
              ? {
                  ...savedPatient,
                  status: patient.status || "Active",
                }
              : patient
          )
        );

        alert("Patient updated successfully!");
      } else {
        setPatients((prevPatients) => [
          ...prevPatients,
          {
            ...savedPatient,
            status: "Active",
          },
        ]);

        alert("Patient added successfully!");
      }

      // Reset form
      setNewPatient({
        name: "",
        age: "",
        gender: "",
        phone: "",
        email: "",
        address: "",
        bloodGroup: "",
      });

      setEditingPatientId(null);
      setShowForm(false);
    } catch (error) {
      console.error("Error saving patient:", error);
      alert("Failed to save patient. Check the browser console.");
    }
  };

  // Delete patient
  const handleDeletePatient = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this patient?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `${API_URL}/patients/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete patient");
      }

      setPatients((prevPatients) =>
        prevPatients.filter((patient) => patient.id !== id)
      );

      alert("Patient deleted successfully!");
    } catch (error) {
      console.error("Error deleting patient:", error);
      alert("Failed to delete patient.");
    }
  };

  // Open Add Patient form
  const handleOpenAddPatient = () => {
    setEditingPatientId(null);

    setNewPatient({
      name: "",
      age: "",
      gender: "",
      phone: "",
      email: "",
      address: "",
      bloodGroup: "",
    });

    setShowForm(true);
  };

  // Search patients
  const filteredPatients = patients.filter((patient) =>
    patient.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="patients-page">

      {/* HEADER */}
      <header className="patients-header">
        <div>
          <p className="page-subtitle">
            Healthcare Management
          </p>

          <h1>Patients</h1>

          <p className="page-description">
            Manage and view patient healthcare information.
          </p>
        </div>

        {/* HEADER BUTTONS */}
        <div className="patients-header-actions">

          <button
            className="back-dashboard-button"
            onClick={() => navigate("/dashboard")}
          >
            ← Back to Dashboard
          </button>

          <button
            className="switch-appointments-button"
            onClick={() => navigate("/appointments")}
          >
            Switch to Appointments →
          </button>

          <button
            className="add-patient-button"
            onClick={handleOpenAddPatient}
          >
            + Add New Patient
          </button>

        </div>
      </header>

      {/* ADD / EDIT PATIENT FORM */}
      {showForm && (
        <section className="add-patient-card">

          <div className="add-patient-header">
            <div>
              <h2>
                {editingPatientId
                  ? "Edit Patient"
                  : "Add New Patient"}
              </h2>

              <p>
                Enter the patient's healthcare details.
              </p>
            </div>

            <button
              className="close-form-button"
              onClick={() => {
                setShowForm(false);
                setEditingPatientId(null);
              }}
            >
              ✕
            </button>
          </div>

          <form
            className="add-patient-form"
            onSubmit={handleAddPatient}
          >

            {/* NAME */}
            <div className="form-group">
              <label>Full Name *</label>

              <input
                type="text"
                name="name"
                placeholder="Enter patient name"
                value={newPatient.name}
                onChange={handleChange}
              />
            </div>

            {/* AGE */}
            <div className="form-group">
              <label>Age *</label>

              <input
                type="number"
                name="age"
                placeholder="Enter age"
                value={newPatient.age}
                onChange={handleChange}
              />
            </div>

            {/* GENDER */}
            <div className="form-group">
              <label>Gender *</label>

              <select
                name="gender"
                value={newPatient.gender}
                onChange={handleChange}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* PHONE */}
            <div className="form-group">
              <label>Phone Number *</label>

              <input
                type="text"
                name="phone"
                placeholder="Enter phone number"
                value={newPatient.phone}
                onChange={handleChange}
              />
            </div>

            {/* EMAIL */}
            <div className="form-group">
              <label>Email</label>

              <input
                type="email"
                name="email"
                placeholder="Enter email address"
                value={newPatient.email}
                onChange={handleChange}
              />
            </div>

            {/* BLOOD GROUP */}
            <div className="form-group">
              <label>Blood Group *</label>

              <select
                name="bloodGroup"
                value={newPatient.bloodGroup}
                onChange={handleChange}
              >
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>

            {/* ADDRESS */}
            <div className="form-group full-width">
              <label>Address</label>

              <input
                type="text"
                name="address"
                placeholder="Enter patient address"
                value={newPatient.address}
                onChange={handleChange}
              />
            </div>

            {/* FORM BUTTONS */}
            <div className="form-actions">

              <button
                type="button"
                className="cancel-button"
                onClick={() => {
                  setShowForm(false);
                  setEditingPatientId(null);
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="save-patient-button"
              >
                {editingPatientId
                  ? "Update Patient"
                  : "Save Patient"}
              </button>

            </div>

          </form>
        </section>
      )}

      {/* SEARCH */}
      <section className="patients-toolbar">

        <input
          type="text"
          placeholder="Search patient by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <p>
          Showing <strong>{filteredPatients.length}</strong> patients
        </p>

      </section>

      {/* PATIENT TABLE */}
      <section className="patients-table-card">

        <div className="table-wrapper">

          <table>

            <thead>
              <tr>
                <th>Patient</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Phone</th>
                <th>Blood Group</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {filteredPatients.map((patient) => (
                <tr key={patient.id}>

                  {/* PATIENT NAME */}
                  <td>
                    <div className="patient-name-cell">

                      <div className="patient-list-avatar">
                        {patient.name
                          ? patient.name.charAt(0).toUpperCase()
                          : "P"}
                      </div>

                      <strong>{patient.name}</strong>

                    </div>
                  </td>

                  <td>{patient.age || "-"}</td>
                  <td>{patient.gender || "-"}</td>
                  <td>{patient.phone || "-"}</td>
                  <td>{patient.bloodGroup || "-"}</td>

                  {/* STATUS */}
                  <td>
                    <span className="status active">
                      Active
                    </span>
                  </td>

                  {/* ACTIONS */}
                  <td className="patient-actions">

                    <button
                      className="view-button"
                      onClick={() =>
                        navigate(`/patients/${patient.id}`, {
                          state: { patient },
                        })
                      }
                    >
                      View →
                    </button>

                    <button
                      className="edit-button"
                      onClick={() => {
                        setEditingPatientId(patient.id);

                        setNewPatient({
                          name: patient.name || "",
                          age: patient.age || "",
                          gender: patient.gender || "",
                          phone: patient.phone || "",
                          email: patient.email || "",
                          address: patient.address || "",
                          bloodGroup: patient.bloodGroup || "",
                        });

                        setShowForm(true);

                        window.scrollTo({
                          top: 0,
                          behavior: "smooth",
                        });
                      }}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-button"
                      onClick={() =>
                        handleDeletePatient(patient.id)
                      }
                    >
                      Delete
                    </button>

                  </td>

                </tr>
              ))}

              {/* NO DATA */}
              {filteredPatients.length === 0 && (
                <tr>
                  <td
                    colSpan="7"
                    className="no-data"
                  >
                    No patients found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </section>

    </div>
  );
}

export default Patients;
