import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import "../styles/MedicalRecords.css";

function MedicalRecords() {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();

  const patient = location.state?.patient;

  // Medical records backend se aayenge
  const [records, setRecords] = useState([]);

  const [showForm, setShowForm] = useState(false);

  const [newRecord, setNewRecord] = useState({
    date: "",
    diagnosis: "",
    doctor: "",
    notes: "",
  });

  // Page load hone par backend se patient ke records fetch karo
  useEffect(() => {
    if (!id) return;

    fetch(`http://localhost:5173/api/medical-records/patient/${id}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch medical records");
        }
        return response.json();
      })
      .then((data) => {
        setRecords(data);
      })
      .catch((error) => {
        console.error("Error fetching medical records:", error);
      });
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setNewRecord({
      ...newRecord,
      [name]: value,
    });
  };

  // Medical record backend/database me save karo
  const handleAddRecord = async (e) => {
    e.preventDefault();

    if (
      !newRecord.date ||
      !newRecord.diagnosis ||
      !newRecord.doctor ||
      !newRecord.notes
    ) {
      alert("Please fill all medical record details.");
      return;
    }

    const recordToAdd = {
      patientId: Number(id),
      ...newRecord,
    };

    try {
      const response = await fetch(
        "http://localhost:5173/api/medical-records",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(recordToAdd),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Backend error:", response.status, errorText);
        alert(`Failed to add medical record. Error: ${response.status}`);
        return;
      }

      const savedRecord = await response.json();

      // Naya record turant screen par dikhao
      setRecords((prevRecords) => [
        savedRecord,
        ...prevRecords,
      ]);

      // Form reset
      setNewRecord({
        date: "",
        diagnosis: "",
        doctor: "",
        notes: "",
      });

      setShowForm(false);

      alert("Medical record added successfully!");
    } catch (error) {
      console.error("Error adding medical record:", error);
      alert("Failed to connect to backend.");
    }
  };

  // IMPORTANT: Hooks ke baad condition
  if (!patient) {
    return (
      <div className="medical-records-page">
        <button
          className="back-button"
          onClick={() => navigate("/patients")}
        >
          ← Back to Patients
        </button>

        <div className="records-card">
          <h2>Patient Not Found</h2>
          <p>Please go back and select a patient again.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="medical-records-page">
      <button
        className="back-button"
        onClick={() =>
          navigate(`/patients/${id}`, {
            state: { patient },
          })
        }
      >
        ← Back to Patient Profile
      </button>

      <header className="records-header">
        <div>
          <p className="records-subtitle">
            PATIENT HEALTHCARE HISTORY
          </p>

          <h1>Medical Records</h1>

          <p>
            Medical history for <strong>{patient.name}</strong>
          </p>
        </div>

        <button
          className="add-record-button"
          onClick={() => setShowForm(true)}
        >
          + Add Medical Record
        </button>
      </header>

      {showForm && (
        <section className="add-record-card">
          <div className="add-record-header">
            <div>
              <h2>Add Medical Record</h2>
              <p>Add a new healthcare record for {patient.name}</p>
            </div>

            <button
              className="close-record-button"
              onClick={() => setShowForm(false)}
            >
              ✕
            </button>
          </div>

          <form
            className="add-record-form"
            onSubmit={handleAddRecord}
          >
            <div className="record-form-group">
              <label>Visit Date</label>

              <input
                type="date"
                name="date"
                value={newRecord.date}
                onChange={handleChange}
              />
            </div>

            <div className="record-form-group">
              <label>Doctor Name</label>

              <input
                type="text"
                name="doctor"
                placeholder="Enter doctor name"
                value={newRecord.doctor}
                onChange={handleChange}
              />
            </div>

            <div className="record-form-group full-width">
              <label>Diagnosis</label>

              <input
                type="text"
                name="diagnosis"
                placeholder="Enter diagnosis"
                value={newRecord.diagnosis}
                onChange={handleChange}
              />
            </div>

            <div className="record-form-group full-width">
              <label>Doctor Notes</label>

              <textarea
                name="notes"
                placeholder="Enter medical notes..."
                value={newRecord.notes}
                onChange={handleChange}
              />
            </div>

            <div className="record-form-actions">
              <button
                type="button"
                className="cancel-record-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="save-record-button"
              >
                Save Medical Record
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="records-list">
        {records.length === 0 ? (
          <div className="records-card">
            <h2>No Medical Records</h2>
            <p>No medical records found for this patient.</p>
          </div>
        ) : (
          records.map((record) => (
            <div className="record-card" key={record.id}>
              <div className="record-date">
                📅 {record.date}
              </div>

              <div className="record-content">
                <h2>{record.diagnosis}</h2>

                <p className="doctor-name">
                  👨‍⚕️ {record.doctor}
                </p>

                <p className="record-notes">
                  {record.notes}
                </p>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default MedicalRecords;