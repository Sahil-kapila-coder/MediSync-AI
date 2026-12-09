import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import "../styles/Prescriptions.css";

function Prescriptions() {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();

  const patient = location.state?.patient;

  const [prescriptions, setPrescriptions] = useState([]);
  const [showForm, setShowForm] = useState(false);

  const [newPrescription, setNewPrescription] = useState({
    date: "",
    doctor: "",
    medicine: "",
    dosage: "",
    duration: "",
    instructions: "",
  });

  // Get all prescriptions for this patient
  useEffect(() => {
    if (!id) return;

    fetch(`http://localhost:5173/api/prescriptions/patient/${id}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch prescriptions");
        }
        return response.json();
      })
      .then((data) => {
        setPrescriptions(data);
      })
      .catch((error) => {
        console.error("Error fetching prescriptions:", error);
        setPrescriptions([]);
      });
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setNewPrescription({
      ...newPrescription,
      [name]: value,
    });
  };

  const handleAddPrescription = async (e) => {
    e.preventDefault();

    if (
      !newPrescription.date ||
      !newPrescription.doctor ||
      !newPrescription.medicine ||
      !newPrescription.dosage ||
      !newPrescription.duration ||
      !newPrescription.instructions
    ) {
      alert("Please fill all prescription details.");
      return;
    }

    const prescriptionToAdd = {
      patientId: Number(id),
      ...newPrescription,
    };

    try {
      const response = await fetch(
        "http://localhost:5173/api/prescriptions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(prescriptionToAdd),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Backend error:", response.status, errorText);

        alert(`Failed to add prescription. Error: ${response.status}`);
        return;
      }

      const savedPrescription = await response.json();

      setPrescriptions((prevPrescriptions) => [
        savedPrescription,
        ...prevPrescriptions,
      ]);

      setNewPrescription({
        date: "",
        doctor: "",
        medicine: "",
        dosage: "",
        duration: "",
        instructions: "",
      });

      setShowForm(false);

      alert("Prescription added successfully!");
    } catch (error) {
      console.error("Error adding prescription:", error);
      alert("Failed to connect to backend.");
    }
  };

  if (!patient) {
    return (
      <div className="prescriptions-page">
        <button
          className="back-button"
          onClick={() => navigate("/patients")}
        >
          ← Back to Patients
        </button>

        <div className="prescription-card">
          <h2>Patient Not Found</h2>
          <p>Please go back and select a patient again.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="prescriptions-page">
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

      <header className="prescriptions-header">
        <div>
          <p className="prescriptions-subtitle">
            PATIENT PRESCRIPTION HISTORY
          </p>

          <h1>Prescriptions</h1>

          <p>
            Prescription history for <strong>{patient.name}</strong>
          </p>
        </div>

        <button
          className="add-prescription-button"
          onClick={() => setShowForm(true)}
        >
          + Add Prescription
        </button>
      </header>

      {showForm && (
        <section className="add-prescription-card">
          <div className="add-prescription-header">
            <div>
              <h2>Add New Prescription</h2>
              <p>Create a prescription for {patient.name}</p>
            </div>

            <button
              className="close-prescription-button"
              onClick={() => setShowForm(false)}
            >
              ✕
            </button>
          </div>

          <form
            className="add-prescription-form"
            onSubmit={handleAddPrescription}
          >
            <div className="prescription-form-group">
              <label>Prescription Date</label>

              <input
                type="date"
                name="date"
                value={newPrescription.date}
                onChange={handleChange}
              />
            </div>

            <div className="prescription-form-group">
              <label>Doctor Name</label>

              <input
                type="text"
                name="doctor"
                placeholder="Enter doctor name"
                value={newPrescription.doctor}
                onChange={handleChange}
              />
            </div>

            <div className="prescription-form-group">
              <label>Medicine Name</label>

              <input
                type="text"
                name="medicine"
                placeholder="Enter medicine name"
                value={newPrescription.medicine}
                onChange={handleChange}
              />
            </div>

            <div className="prescription-form-group">
              <label>Dosage</label>

              <input
                type="text"
                name="dosage"
                placeholder="Example: 1 tablet twice daily"
                value={newPrescription.dosage}
                onChange={handleChange}
              />
            </div>

            <div className="prescription-form-group full-width">
              <label>Duration</label>

              <input
                type="text"
                name="duration"
                placeholder="Example: 5 days"
                value={newPrescription.duration}
                onChange={handleChange}
              />
            </div>

            <div className="prescription-form-group full-width">
              <label>Instructions</label>

              <textarea
                name="instructions"
                placeholder="Enter instructions..."
                value={newPrescription.instructions}
                onChange={handleChange}
              />
            </div>

            <div className="prescription-form-actions">
              <button
                type="button"
                className="cancel-prescription-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="save-prescription-button"
              >
                Save Prescription
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="prescriptions-list">
        {prescriptions.length === 0 ? (
          <div className="prescription-card">
            <h2>No Prescriptions Found</h2>
            <p>No prescription has been added for this patient yet.</p>
          </div>
        ) : (
          prescriptions.map((prescription) => (
            <div className="prescription-card" key={prescription.id}>
              <div className="prescription-top">
                <div>
                  <span className="prescription-date">
                    📅 {prescription.date}
                  </span>

                  <h2>{prescription.medicine}</h2>

                  <p className="prescription-doctor">
                    👨‍⚕️ {prescription.doctor}
                  </p>
                </div>

                <span className="duration-badge">
                  {prescription.duration}
                </span>
              </div>

              <div className="prescription-details">
                <div>
                  <span>Dosage</span>
                  <strong>{prescription.dosage}</strong>
                </div>

                <div>
                  <span>Instructions</span>
                  <strong>{prescription.instructions}</strong>
                </div>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default Prescriptions;