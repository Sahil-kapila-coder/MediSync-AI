package com.medisync.controller;

import com.medisync.entity.Prescription;
import com.medisync.repository.PrescriptionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/prescriptions")
@CrossOrigin(origins = "http://localhost:5173")
public class PrescriptionController {

    @Autowired
    private PrescriptionRepository prescriptionRepository;

    // Get all prescriptions
    @GetMapping
    public List<Prescription> getAllPrescriptions() {
        return prescriptionRepository.findAll();
    }

    // Get prescriptions by Patient ID
    @GetMapping("/patient/{patientId}")
    public List<Prescription> getPrescriptionsByPatientId(
            @PathVariable Long patientId
    ) {
        return prescriptionRepository.findByPatientId(patientId);
    }

    // Add prescription
    @PostMapping
    public Prescription addPrescription(
            @RequestBody Prescription prescription
    ) {
        return prescriptionRepository.save(prescription);
    }

    // Delete prescription
    @DeleteMapping("/{id}")
    public String deletePrescription(@PathVariable Long id) {
        prescriptionRepository.deleteById(id);
        return "Prescription deleted successfully";
    }
}