package com.medisync.controller;

import com.medisync.entity.MedicalRecord;
import com.medisync.repository.MedicalRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medical-records")
@CrossOrigin(origins = "http://localhost:5173")
public class MedicalRecordController {

    @Autowired
    private MedicalRecordRepository medicalRecordRepository;


    // Get records of a specific patient
    @GetMapping("/patient/{patientId}")
    public List<MedicalRecord> getRecordsByPatientId(
            @PathVariable Long patientId
    ) {
        return medicalRecordRepository.findByPatientId(patientId);
    }


    // Add medical record
    @PostMapping
    public MedicalRecord addMedicalRecord(
            @RequestBody MedicalRecord medicalRecord
    ) {
        return medicalRecordRepository.save(medicalRecord);
    }


    // Delete medical record
    @DeleteMapping("/{id}")
    public String deleteMedicalRecord(@PathVariable Long id) {
        medicalRecordRepository.deleteById(id);
        return "Medical record deleted successfully";
    }
}