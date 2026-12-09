import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Appointments.css";

const API_URL = "http://localhost:5175/api";

function Appointments() {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [showForm, setShowForm] = useState(false);

  const getEmptyAppointment = () => ({
    patient: "",
    patientId: null,
    age: "",
    gender: "",
    phone: "",
    email: "",
    address: "",
    bloodGroup: "",
    doctor: "",
    date: "",
    time: "",
    status: "Scheduled",
  });

  const [newAppointment, setNewAppointment] = useState(
    getEmptyAppointment()
  );

  // ==============================
  // AUTH HEADERS
  // ==============================
  const getAuthHeaders = () => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("authToken");

    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  // ==============================
  // LOAD ALL APPOINTMENTS
  // ==============================
  const loadAppointments = async () => {
    try {
      const response = await fetch(
        `${API_URL}/appointments`,
        {
          headers: getAuthHeaders(),
        }
      );

      if (!response.ok) {
        if (response.status === 403) {
          throw new Error(
            "Access denied. Please login with ADMIN, DOCTOR or RECEPTIONIST account."
          );
        }

        throw new Error("Failed to fetch appointments");
      }

      const data = await response.json();
      setAppointments(data);
    } catch (error) {
      console.error("Error fetching appointments:", error);
    }
  };

  // ==============================
  // LOAD ALL PATIENTS
  // ==============================
  const loadPatients = async () => {
    try {
      const response = await fetch(
        `${API_URL}/patients`,
        {
          headers: getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch patients");
      }

      const data = await response.json();
      setPatients(data);
    } catch (error) {
      console.error("Error fetching patients:", error);
    }
  };

  useEffect(() => {
    loadAppointments();
    loadPatients();
  }, []);

  // ==============================
  // HANDLE NORMAL INPUT CHANGE
  // ==============================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setNewAppointment((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==============================
  // HANDLE PATIENT SELECTION
  // ==============================
  const handlePatientChange = (e) => {
    const value = e.target.value;

    const selectedPatient = patients.find(
      (patient) =>
        patient.name &&
        patient.name.toLowerCase() === value.toLowerCase()
    );

    if (selectedPatient) {
      setNewAppointment((prev) => ({
        ...prev,
        patient: selectedPatient.name || "",
        patientId: selectedPatient.id || null,
        age: selectedPatient.age || "",
        gender: selectedPatient.gender || "",
        phone: selectedPatient.phone || "",
        email: selectedPatient.email || "",
        address: selectedPatient.address || "",
        bloodGroup: selectedPatient.bloodGroup || "",
      }));
    } else {
      setNewAppointment((prev) => ({
        ...prev,
        patient: value,
        patientId: null,
      }));
    }
  };

  // ==============================
  // BOOK NEW APPOINTMENT
  // ==============================
  const handleAddAppointment = async (e) => {
    e.preventDefault();

    if (
      !newAppointment.patient.trim() ||
      !newAppointment.age ||
      !newAppointment.gender ||
      !newAppointment.phone.trim() ||
      !newAppointment.doctor.trim() ||
      !newAppointment.date ||
      !newAppointment.time
    ) {
      alert(
        "Please fill all required patient and appointment details."
      );
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/appointments`,
        {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            ...newAppointment,
            age: Number(newAppointment.age),
            patient: newAppointment.patient.trim(),
            phone: newAppointment.phone.trim(),
            doctor: newAppointment.doctor.trim(),
            email: newAppointment.email
              ? newAppointment.email.trim()
              : "",
            address: newAppointment.address
              ? newAppointment.address.trim()
              : "",
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();

        console.error(
          "Backend error:",
          response.status,
          errorText
        );

        if (response.status === 403) {
          alert(
            "Access Denied (403). Please login with ADMIN, DOCTOR or RECEPTIONIST account."
          );
        } else {
          alert(
            `Failed to book appointment. Error: ${response.status}`
          );
        }

        return;
      }

      const savedAppointment = await response.json();

      setAppointments((prev) => [
        savedAppointment,
        ...prev,
      ]);

      setNewAppointment(getEmptyAppointment());
      setShowForm(false);

      alert("Appointment booked successfully!");
    } catch (error) {
      console.error("Error booking appointment:", error);
      alert("Failed to connect to backend.");
    }
  };

  // ==============================
  // CHECK PATIENT
  // ==============================
  const handleCheckPatient = async (appointment) => {
    try {
      const response = await fetch(
        `${API_URL}/appointments/${appointment.id}/check-patient`,
        {
          method: "POST",
          headers: getAuthHeaders(),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();

        console.error(
          "Error checking patient:",
          response.status,
          errorText
        );

        if (response.status === 403) {
          alert("Access denied. Please login again.");
        } else {
          alert("Failed to check patient.");
        }

        return;
      }

      const patient = await response.json();

      if (!patient || !patient.id) {
        alert("Patient could not be created.");
        return;
      }

      setPatients((prevPatients) => {
        const alreadyExists = prevPatients.some(
          (p) => p.id === patient.id
        );

        if (alreadyExists) {
          return prevPatients;
        }

        return [...prevPatients, patient];
      });

      navigate(`/patients/${patient.id}`);
    } catch (error) {
      console.error("Error checking patient:", error);
      alert("Failed to connect to backend.");
    }
  };

  // ==============================
  // UPDATE APPOINTMENT STATUS
  // ==============================
  const handleStatusChange = async (
    appointmentId,
    newStatus
  ) => {
    try {
      const response = await fetch(
        `${API_URL}/appointments/${appointmentId}/status`,
        {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      if (!response.ok) {
        if (response.status === 403) {
          alert("Access denied.");
          return;
        }

        throw new Error(
          "Failed to update appointment status"
        );
      }

      const updatedAppointment = await response.json();

      setAppointments((prevAppointments) =>
        prevAppointments.map((appointment) =>
          appointment.id === appointmentId
            ? {
                ...appointment,
                status: updatedAppointment.status,
              }
            : appointment
        )
      );

      alert(`Appointment marked as ${newStatus}`);
    } catch (error) {
      console.error(
        "Error updating appointment status:",
        error
      );

      alert("Failed to update appointment status.");
    }
  };

  // ==============================
  // DELETE APPOINTMENT
  // ==============================
  const handleDeleteAppointment = async (
    appointment
  ) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${appointment.patient}'s appointment?`
    );

    if (!confirmDelete) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/appointments/${appointment.id}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(),
        }
      );

      if (!response.ok) {
        if (response.status === 403) {
          alert("Access denied.");
          return;
        }

        throw new Error(
          "Failed to delete appointment"
        );
      }

      setAppointments((prevAppointments) =>
        prevAppointments.filter(
          (item) => item.id !== appointment.id
        )
      );

      alert("Appointment deleted successfully!");
    } catch (error) {
      console.error(
        "Error deleting appointment:",
        error
      );

      alert("Failed to delete appointment.");
    }
  };

  // ==============================
  // CLOSE FORM
  // ==============================
  const handleCloseForm = () => {
    setShowForm(false);
    setNewAppointment(getEmptyAppointment());
  };

  // ==============================
  // GET STATUS CLASS
  // ==============================
  const getStatusClass = (status) => {
    if (!status) {
      return "scheduled";
    }

    return status.toLowerCase();
  };

  return (
    <div className="appointments-page">

      {/* HEADER */}
      <div className="appointments-header">

        <div>
          <p className="appointments-subtitle">
            APPOINTMENT MANAGEMENT
          </p>

          <h1>Appointments</h1>

          <p>
            Manage and schedule patient appointments
          </p>
        </div>

        {/* HEADER BUTTONS */}
        <div className="appointments-header-actions">

          <button
            className="switch-patients-button"
            onClick={() => navigate("/patients")}
          >
            ⇄ Switch to Patients
          </button>

          <button
            className="back-dashboard-button"
            onClick={() => navigate("/dashboard")}
          >
            ← Dashboard
          </button>

          <button
            className="add-appointment-button"
            onClick={() => setShowForm(true)}
          >
            + Book Appointment
          </button>

        </div>

      </div>

      {/* BOOK APPOINTMENT FORM */}
      {showForm && (
        <section className="add-appointment-card">

          <div className="add-appointment-header">

            <div>
              <h2>Book New Appointment</h2>

              <p>
                Select an existing patient or enter a new patient
              </p>
            </div>

            <button
              type="button"
              className="close-appointment-button"
              onClick={handleCloseForm}
            >
              ✕
            </button>

          </div>

          <form
            className="add-appointment-form"
            onSubmit={handleAddAppointment}
          >

            {/* PATIENT NAME */}
            <div className="appointment-form-group">
              <label>Patient Name *</label>

              <input
                type="text"
                name="patient"
                list="patient-list"
                placeholder="Select or enter patient name"
                value={newAppointment.patient}
                onChange={handlePatientChange}
                autoComplete="off"
              />

              <datalist id="patient-list">
                {patients.map((patient) => (
                  <option
                    key={patient.id}
                    value={patient.name}
                  />
                ))}
              </datalist>
            </div>

            {/* AGE */}
            <div className="appointment-form-group">
              <label>Age *</label>

              <input
                type="number"
                name="age"
                placeholder="Enter age"
                value={newAppointment.age}
                onChange={handleChange}
              />
            </div>

            {/* GENDER */}
            <div className="appointment-form-group">
              <label>Gender *</label>

              <select
                name="gender"
                value={newAppointment.gender}
                onChange={handleChange}
              >
                <option value="">
                  Select Gender
                </option>

                <option value="Male">
                  Male
                </option>

                <option value="Female">
                  Female
                </option>

                <option value="Other">
                  Other
                </option>
              </select>
            </div>

            {/* PHONE */}
            <div className="appointment-form-group">
              <label>Phone *</label>

              <input
                type="text"
                name="phone"
                placeholder="Enter phone number"
                value={newAppointment.phone}
                onChange={handleChange}
              />
            </div>

            {/* EMAIL */}
            <div className="appointment-form-group">
              <label>Email</label>

              <input
                type="email"
                name="email"
                placeholder="Enter email"
                value={newAppointment.email}
                onChange={handleChange}
              />
            </div>

            {/* BLOOD GROUP */}
            <div className="appointment-form-group">
              <label>Blood Group</label>

              <select
                name="bloodGroup"
                value={newAppointment.bloodGroup}
                onChange={handleChange}
              >
                <option value="">
                  Select Blood Group
                </option>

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
            <div className="appointment-form-group full-width">
              <label>Address</label>

              <input
                type="text"
                name="address"
                placeholder="Enter patient address"
                value={newAppointment.address}
                onChange={handleChange}
              />
            </div>

            {/* DOCTOR */}
            <div className="appointment-form-group">
              <label>Doctor Name *</label>

              <input
                type="text"
                name="doctor"
                placeholder="Enter doctor name"
                value={newAppointment.doctor}
                onChange={handleChange}
              />
            </div>

            {/* DATE */}
            <div className="appointment-form-group">
              <label>Appointment Date *</label>

              <input
                type="date"
                name="date"
                value={newAppointment.date}
                onChange={handleChange}
              />
            </div>

            {/* TIME */}
            <div className="appointment-form-group">
              <label>Appointment Time *</label>

              <input
                type="time"
                name="time"
                value={newAppointment.time}
                onChange={handleChange}
              />
            </div>

            {/* STATUS */}
            <div className="appointment-form-group">
              <label>Status</label>

              <select
                name="status"
                value={newAppointment.status}
                onChange={handleChange}
              >
                <option value="Scheduled">
                  Scheduled
                </option>

                <option value="Completed">
                  Completed
                </option>

                <option value="Cancelled">
                  Cancelled
                </option>
              </select>
            </div>

            {/* FORM BUTTONS */}
            <div className="appointment-form-actions">

              <button
                type="button"
                className="cancel-appointment-button"
                onClick={handleCloseForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="save-appointment-button"
              >
                Book Appointment
              </button>

            </div>

          </form>

        </section>
      )}

      {/* APPOINTMENTS TABLE */}
      <section className="appointments-table-card">

        <div className="appointments-table-header">

          <h2>All Appointments</h2>

          <span>
            {appointments.length} Total
          </span>

        </div>

        <div className="table-wrapper">

          <table className="appointments-table">

            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {appointments.length === 0 ? (

                <tr>
                  <td colSpan="6">
                    No appointments found.
                  </td>
                </tr>

              ) : (

                appointments.map((appointment) => (

                  <tr key={appointment.id}>

                    <td>
                      {appointment.patient}
                    </td>

                    <td>
                      {appointment.doctor}
                    </td>

                    <td>
                      {appointment.date}
                    </td>

                    <td>
                      {appointment.time}
                    </td>

                    {/* STATUS DROPDOWN */}
                    <td>
                      <select
                        className={`appointment-status-select ${getStatusClass(
                          appointment.status
                        )}`}
                        value={appointment.status || "Scheduled"}
                        onChange={(e) =>
                          handleStatusChange(
                            appointment.id,
                            e.target.value
                          )
                        }
                      >
                        <option value="Scheduled">
                          Scheduled
                        </option>

                        <option value="Completed">
                          Completed
                        </option>

                        <option value="Cancelled">
                          Cancelled
                        </option>
                      </select>
                    </td>

                    {/* ACTION BUTTONS */}
                    <td>
                      <div className="appointment-action-buttons">

                        <button
                          className="check-patient-button"
                          onClick={() =>
                            handleCheckPatient(appointment)
                          }
                        >
                          Check Patient
                        </button>

                        <button
                          className="delete-appointment-button"
                          onClick={() =>
                            handleDeleteAppointment(appointment)
                          }
                        >
                          🗑 Delete
                        </button>

                      </div>
                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      </section>

    </div>
  );
}

export default Appointments;