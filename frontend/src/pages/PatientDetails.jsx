
import { useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import "../styles/PatientDetails.css";

const API_URL = "http://localhost:5175/api";

function PatientDetails() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);

  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);

  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchPatientDetails = async () => {
      try {
        setLoading(true);
        setError("");

        console.log("Patient ID:", id);
        console.log("Fetching:", `${API_URL}/patients/${id}`);

        // 1. Fetch patient details
        const patientResponse = await fetch(
          `${API_URL}/patients/${id}`
        );

        if (!patientResponse.ok) {
          throw new Error(
            `Patient API error: ${patientResponse.status}`
          );
        }

        const patientData = await patientResponse.json();

        if (!patientData || !patientData.id) {
          throw new Error("Patient data is empty or invalid.");
        }

        if (isMounted) {
          setPatient(patientData);
        }

        console.log("Patient loaded:", patientData);

        // 2. Fetch optional data independently
        const fetchOptionalData = async (endpoint) => {
          try {
            const response = await fetch(
              `${API_URL}/${endpoint}`
            );

            if (!response.ok) {
              console.warn(
                `${endpoint} API returned:`,
                response.status
              );
              return [];
            }

            const data = await response.json();

            return Array.isArray(data) ? data : [];
          } catch (error) {
            console.error(`${endpoint} error:`, error);
            return [];
          }
        };

        const [
          appointmentsData,
          prescriptionsData,
          recordsData
        ] = await Promise.all([
          fetchOptionalData("appointments"),
          fetchOptionalData("prescriptions"),
          fetchOptionalData("medical-records")
        ]);

        // 3. Match data with patient
        const matchesPatient = (item) => {
          return (
            Number(item.patientId) === Number(id) ||
            item.patient === patientData.name ||
            item.patientName === patientData.name
          );
        };

        if (isMounted) {
          setAppointments(
            appointmentsData.filter(matchesPatient)
          );

          setPrescriptions(
            prescriptionsData.filter(matchesPatient)
          );

          setMedicalRecords(
            recordsData.filter(matchesPatient)
          );
        }

      } catch (error) {
        console.error("Patient details error:", error);

        if (isMounted) {
          setPatient(null);
          setError(error.message || "Unable to load patient.");
        }

      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (id) {
      fetchPatientDetails();
    } else {
      setError("Patient ID is missing.");
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Loading screen
  if (loading) {
    return (
      <div className="patient-details-page">
        <h2>Loading patient details...</h2>
      </div>
    );
  }

  // Patient not found
  if (!patient) {
    return (
      <div className="patient-details-page">
        <button
          className="back-button"
          onClick={() => navigate("/patients")}
        >
          ← Back to Patients
        </button>

        <div className="details-card">
          <h2>Patient Not Found</h2>
          <p>
            {error || "Unable to load patient details."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="patient-details-page">

      <button
        className="back-button"
        onClick={() => navigate("/patients")}
      >
        ← Back to Patients
      </button>

      {/* PATIENT PROFILE HEADER */}
      <div className="patient-profile-header">

        <div className="profile-main-info">

          <div className="large-avatar">
            {patient.name?.charAt(0).toUpperCase() || "P"}
          </div>

          <div>
            <p className="profile-label">PATIENT PROFILE</p>

            <h1>{patient.name || "Unknown Patient"}</h1>

            <p className="patient-id">
              Patient ID: {patient.id}
            </p>
          </div>

        </div>

        <span className="profile-status">
          {patient.status || "Active"}
        </span>

      </div>

      {/* DETAILS GRID */}
      <section className="details-grid">

        {/* PERSONAL INFORMATION */}
        <div className="details-card">

          <h2>Personal Information</h2>

          <div className="detail-row">
            <span>Full Name</span>
            <strong>{patient.name || "-"}</strong>
          </div>

          <div className="detail-row">
            <span>Age</span>
            <strong>
              {patient.age ? `${patient.age} years` : "-"}
            </strong>
          </div>

          <div className="detail-row">
            <span>Gender</span>
            <strong>{patient.gender || "-"}</strong>
          </div>

          <div className="detail-row">
            <span>Phone</span>
            <strong>{patient.phone || "-"}</strong>
          </div>

          <div className="detail-row">
            <span>Email</span>
            <strong>{patient.email || "-"}</strong>
          </div>

          <div className="detail-row">
            <span>Address</span>
            <strong>{patient.address || "-"}</strong>
          </div>

          <div className="detail-row">
            <span>Blood Group</span>
            <strong>{patient.bloodGroup || "-"}</strong>
          </div>

        </div>

        {/* MEDICAL SUMMARY */}
        <div className="details-card">

          <h2>Medical Summary</h2>

          <div className="medical-summary">

            <div>
              <span>Total Appointments</span>
              <strong>{appointments.length}</strong>
            </div>

            <div>
              <span>Prescriptions</span>
              <strong>{prescriptions.length}</strong>
            </div>

            <div>
              <span>Medical Records</span>
              <strong>{medicalRecords.length}</strong>
            </div>

          </div>

          {/* APPOINTMENT HISTORY */}
          <div className="summary-history">

            <h3>Recent Appointments</h3>

            {appointments.length > 0 ? (
              appointments.slice(0, 3).map((appointment) => (
                <div
                  className="summary-item"
                  key={appointment.id}
                >
                  <strong>
                    {appointment.doctor ||
                      appointment.doctorName ||
                      "Doctor"}
                  </strong>

                  <span>
                    {appointment.date || "-"} •{" "}
                    {appointment.time || "-"}
                  </span>
                </div>
              ))
            ) : (
              <p>No appointments found.</p>
            )}

          </div>

          {/* PRESCRIPTION HISTORY */}
          <div className="summary-history">

            <h3>Prescriptions Given</h3>

            {prescriptions.length > 0 ? (
              prescriptions.slice(0, 3).map((prescription) => (
                <div
                  className="summary-item"
                  key={prescription.id}
                >
                  <strong>
                    💊 {prescription.medicine || "Medicine"}
                  </strong>

                  <span>
                    {prescription.doctor ||
                      prescription.doctorName ||
                      "-"}
                  </span>
                </div>
              ))
            ) : (
              <p>No prescriptions found.</p>
            )}

          </div>

          {/* MEDICAL RECORD HISTORY */}
          <div className="summary-history">

            <h3>Recent Medical Records</h3>

            {medicalRecords.length > 0 ? (
              medicalRecords.slice(0, 3).map((record) => (
                <div
                  className="summary-item"
                  key={record.id}
                >
                  <strong>
                    📋 {record.diagnosis || "Medical Record"}
                  </strong>

                  <span>{record.date || "-"}</span>
                </div>
              ))
            ) : (
              <p>No medical records found.</p>
            )}

          </div>

          {/* ACTION BUTTONS */}
          <div className="patient-action-buttons">

            <button
              className="view-records-button"
              onClick={() =>
                navigate(`/patients/${id}/records`, {
                  state: { patient }
                })
              }
            >
              📋 View Medical Records
            </button>

            <button
              className="view-prescriptions-button"
              onClick={() =>
                navigate(`/patients/${id}/prescriptions`, {
                  state: { patient }
                })
              }
            >
              💊 View Prescriptions
            </button>

          </div>

        </div>

      </section>

    </div>
  );
}

export default PatientDetails;
