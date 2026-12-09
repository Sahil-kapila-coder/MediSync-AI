package com.medisync.controller;

import com.medisync.entity.Patient;
import com.medisync.repository.PatientRepository;
import com.medisync.repository.AppointmentRepository;
import com.medisync.repository.MedicalRecordRepository;
import com.medisync.repository.PrescriptionRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/patients")
@CrossOrigin(origins = "http://localhost:5173")
public class PatientController {

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private MedicalRecordRepository medicalRecordRepository;

    @Autowired
    private PrescriptionRepository prescriptionRepository;


    // GET ALL PATIENTS
    @GetMapping
    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }


    // GET PATIENT BY ID
    @GetMapping("/{id}")
    public Patient getPatientById(@PathVariable Long id) {
        return patientRepository.findById(id).orElse(null);
    }


    // GET PATIENT SUMMARY
    @GetMapping("/{id}/summary")
    public Map<String, Long> getPatientSummary(@PathVariable Long id) {

        Map<String, Long> summary = new HashMap<>();

        summary.put(
                "totalAppointments",
                appointmentRepository.countByPatientId(id)
        );

        summary.put(
                "totalPrescriptions",
                prescriptionRepository.countByPatientId(id)
        );

        summary.put(
                "totalMedicalRecords",
                medicalRecordRepository.countByPatientId(id)
        );

        return summary;
    }


    // ADD PATIENT
    @PostMapping
    public Patient addPatient(@RequestBody Patient patient) {
        return patientRepository.save(patient);
    }


    // UPDATE PATIENT
    @PutMapping("/{id}")
    public Patient updatePatient(
            @PathVariable Long id,
            @RequestBody Patient patient
    ) {

        Patient existingPatient =
                patientRepository.findById(id).orElse(null);

        if (existingPatient == null) {
            return null;
        }

        existingPatient.setName(patient.getName());
        existingPatient.setAge(patient.getAge());
        existingPatient.setGender(patient.getGender());
        existingPatient.setPhone(patient.getPhone());
        existingPatient.setEmail(patient.getEmail());
        existingPatient.setAddress(patient.getAddress());
        existingPatient.setBloodGroup(patient.getBloodGroup());

        return patientRepository.save(existingPatient);
    }


    // DELETE PATIENT
    @DeleteMapping("/{id}")
    public String deletePatient(@PathVariable Long id) {

        patientRepository.deleteById(id);

        return "Patient deleted successfully";
    }
}