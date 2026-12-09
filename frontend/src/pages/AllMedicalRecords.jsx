import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/AllMedicalRecords.css";

function AllMedicalRecords() {
  const navigate = useNavigate();

  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      const [recordsResponse, patientsResponse] = await Promise.all([
        fetch("http://localhost:5175/api/medical-records"),
        fetch("http://localhost:5175/api/patients"),
      ]);

      const recordsData = recordsResponse.ok
        ? await recordsResponse.json()
        : [];

      const patientsData = patientsResponse.ok
        ? await patientsResponse.json()
        : [];

      setRecords(Array.isArray(recordsData) ? recordsData : []);
      setPatients(Array.isArray(patientsData) ? patientsData : []);
    } catch (error) {
      console.error("Error loading medical records:", error);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  const getPatient = (patientId) => {
    return patients.find(
      (patient) => Number(patient.id) === Number(patientId)
    );
  };

  const filteredRecords = records.filter((record) => {
    const patient = getPatient(record.patientId);

    const patientName = patient?.name || "";
    const diagnosis = record.diagnosis || "";
    const doctor = record.doctor || "";

    const search = searchTerm.toLowerCase();

    return (
      patientName.toLowerCase().includes(search) ||
      diagnosis.toLowerCase().includes(search) ||
      doctor.toLowerCase().includes(search)
    );
  });

  const handleViewPatientRecord = (record) => {
    const patient = getPatient(record.patientId);

    if (!patient) {
      alert("Patient details not found.");
      return;
    }

    navigate(`/patients/${patient.id}/records`, {
      state: { patient },
    });
  };

  return (
    <div className="all-records-page">
      {/* HEADER */}
      <div className="all-records-header">
        <div>
          <p className="all-records-subtitle">
            HEALTHCARE MANAGEMENT
          </p>

          <h1>Medical Records</h1>

          <p className="all-records-description">
            View and manage all patient healthcare records.
          </p>
        </div>

        <div className="records-header-actions">
          <button
            className="records-refresh-button"
            onClick={fetchData}
          >
            ↻ Refresh
          </button>

          <button
            className="back-dashboard-button"
            onClick={() => navigate("/dashboard")}
          >
            ← Dashboard
          </button>
        </div>
      </div>

      {/* STATS */}
      <section className="records-stats-grid">
        <div className="records-stat-card">
          <div className="records-stat-icon total-records-icon">
            📋
          </div>

          <div>
            <p>Total Records</p>
            <h2>{loading ? "..." : records.length}</h2>
            <span>All healthcare records</span>
          </div>
        </div>

        <div className="records-stat-card">
          <div className="records-stat-icon patients-records-icon">
            👥
          </div>

          <div>
            <p>Patients</p>
            <h2>{loading ? "..." : patients.length}</h2>
            <span>Registered patients</span>
          </div>
        </div>

        <div className="records-stat-card">
          <div className="records-stat-icon doctors-records-icon">
            👨‍⚕️
          </div>

          <div>
            <p>Doctors</p>
            <h2>
              {loading
                ? "..."
                : new Set(
                    records
                      .map((record) => record.doctor)
                      .filter(Boolean)
                  ).size}
            </h2>
            <span>Active in records</span>
          </div>
        </div>
      </section>

      {/* SEARCH */}
      <div className="records-toolbar">
        <div className="records-search-box">
          🔍
          <input
            type="text"
            placeholder="Search by patient, diagnosis or doctor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <span className="records-result-count">
          {filteredRecords.length} records found
        </span>
      </div>

      {/* RECORDS */}
      <section className="all-records-container">
        {loading ? (
          <div className="records-empty-state">
            <div className="empty-record-icon">⏳</div>
            <h2>Loading Medical Records...</h2>
            <p>Please wait while we fetch healthcare data.</p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="records-empty-state">
            <div className="empty-record-icon">📋</div>
            <h2>No Medical Records Found</h2>
            <p>
              Medical records will appear here once they are
              added for patients.
            </p>
          </div>
        ) : (
          <div className="records-table-wrapper">
            <table className="records-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Diagnosis</th>
                  <th>Doctor</th>
                  <th>Visit Date</th>
                  <th>Notes</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((record) => {
                  const patient = getPatient(record.patientId);

                  return (
                    <tr key={record.id}>
                      <td>
                        <div className="patient-cell">
                          <div className="record-patient-avatar">
                            {(patient?.name || "P")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <strong>
                              {patient?.name || "Unknown Patient"}
                            </strong>

                            <span>
                              Patient ID: {record.patientId}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="diagnosis-badge">
                          {record.diagnosis}
                        </span>
                      </td>

                      <td>
                        👨‍⚕️ {record.doctor}
                      </td>

                      <td>
                        📅 {record.date}
                      </td>

                      <td className="notes-cell">
                        {record.notes}
                      </td>

                      <td>
                        <button
                          className="view-record-button"
                          onClick={() =>
                            handleViewPatientRecord(record)
                          }
                        >
                          View →
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AllMedicalRecords;