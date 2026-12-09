package com.medisync.controller;

import com.medisync.entity.Appointment;
import com.medisync.entity.Patient;
import com.medisync.repository.AppointmentRepository;
import com.medisync.repository.PatientRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/appointments")
@CrossOrigin(origins = "http://localhost:5173",
allowCredentials ="true")
public class AppointmentController {

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private PatientRepository patientRepository;


    // ==========================================
    // GET ALL APPOINTMENTS
    // ==========================================
    @GetMapping
    public List<Appointment> getAllAppointments() {

        return appointmentRepository.findAll();
    }


    // ==========================================
    // GET SINGLE APPOINTMENT
    // ==========================================
    @GetMapping("/{id}")
    public ResponseEntity<Appointment> getAppointmentById(
            @PathVariable Long id
    ) {

        Optional<Appointment> appointment =
                appointmentRepository.findById(id);

        if (appointment.isPresent()) {
            return ResponseEntity.ok(appointment.get());
        }

        return ResponseEntity.notFound().build();
    }


    // ==========================================
    // ADD NEW APPOINTMENT
    // ==========================================
    @PostMapping
    public ResponseEntity<Appointment> addAppointment(
            @RequestBody Appointment appointment
    ) {

        // Default status
        if (
                appointment.getStatus() == null ||
                appointment.getStatus().trim().isEmpty()
        ) {
            appointment.setStatus("Scheduled");
        }

        Appointment savedAppointment =
                appointmentRepository.save(appointment);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(savedAppointment);
    }


    // ==========================================
    // UPDATE COMPLETE APPOINTMENT
    // ==========================================
    @PutMapping("/{id}")
    public ResponseEntity<Appointment> updateAppointment(
            @PathVariable Long id,
            @RequestBody Appointment updatedAppointment
    ) {

        Optional<Appointment> appointmentOptional =
                appointmentRepository.findById(id);

        if (appointmentOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Appointment appointment = appointmentOptional.get();

        appointment.setPatient(updatedAppointment.getPatient());
        appointment.setPatientId(updatedAppointment.getPatientId());
        appointment.setAge(updatedAppointment.getAge());
        appointment.setGender(updatedAppointment.getGender());
        appointment.setPhone(updatedAppointment.getPhone());
        appointment.setEmail(updatedAppointment.getEmail());
        appointment.setAddress(updatedAppointment.getAddress());
        appointment.setBloodGroup(updatedAppointment.getBloodGroup());
        appointment.setDoctor(updatedAppointment.getDoctor());
        appointment.setDate(updatedAppointment.getDate());
        appointment.setTime(updatedAppointment.getTime());
        appointment.setStatus(updatedAppointment.getStatus());

        Appointment savedAppointment =
                appointmentRepository.save(appointment);

        return ResponseEntity.ok(savedAppointment);
    }


    // ==========================================
    // UPDATE APPOINTMENT STATUS
    // Scheduled / Completed / Cancelled
    // ==========================================
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateAppointmentStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request
    ) {

        Optional<Appointment> appointmentOptional =
                appointmentRepository.findById(id);

        if (appointmentOptional.isEmpty()) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body("Appointment not found");
        }

        String status = request.get("status");

        // Status empty check
        if (status == null || status.trim().isEmpty()) {

            return ResponseEntity
                    .badRequest()
                    .body("Status is required");
        }

        status = status.trim();

        // Only these 3 statuses allowed
        if (
                !status.equalsIgnoreCase("Scheduled") &&
                !status.equalsIgnoreCase("Completed") &&
                !status.equalsIgnoreCase("Cancelled")
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "Invalid status. Allowed values: " +
                            "Scheduled, Completed, Cancelled"
                    );
        }

        // Proper format store karo
        if (status.equalsIgnoreCase("Scheduled")) {
            status = "Scheduled";
        } else if (status.equalsIgnoreCase("Completed")) {
            status = "Completed";
        } else if (status.equalsIgnoreCase("Cancelled")) {
            status = "Cancelled";
        }

        Appointment appointment =
                appointmentOptional.get();

        appointment.setStatus(status);

        Appointment savedAppointment =
                appointmentRepository.save(appointment);

        return ResponseEntity.ok(savedAppointment);
    }


    // ==========================================
    // CHECK PATIENT
    // ==========================================
    @PostMapping("/{appointmentId}/check-patient")
    public ResponseEntity<Patient> checkPatient(
            @PathVariable Long appointmentId
    ) {

        // Appointment find karo
        Optional<Appointment> appointmentOptional =
                appointmentRepository.findById(appointmentId);

        // Appointment nahi mila
        if (appointmentOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Appointment appointment =
                appointmentOptional.get();


        // ==========================================
        // 1. AGAR ALREADY VALID PATIENT SE LINK HAI
        // ==========================================
        if (appointment.getPatientId() != null) {

            Optional<Patient> existingPatient =
                    patientRepository.findById(
                            appointment.getPatientId()
                    );

            if (existingPatient.isPresent()) {

                return ResponseEntity.ok(
                        existingPatient.get()
                );
            }

            // Agar patient delete ho chuka hai,
            // purana invalid patientId hata do
            appointment.setPatientId(null);

            appointmentRepository.save(appointment);
        }


        // ==========================================
        // 2. PHONE SE EXISTING PATIENT CHECK
        // ==========================================
        List<Patient> patients =
                patientRepository.findAll();

        for (Patient patient : patients) {

            if (
                    appointment.getPhone() != null &&
                    !appointment.getPhone().trim().isEmpty() &&
                    patient.getPhone() != null &&
                    !patient.getPhone().trim().isEmpty() &&
                    appointment.getPhone()
                            .trim()
                            .equals(patient.getPhone().trim())
            ) {

                // Existing patient se appointment link
                appointment.setPatientId(patient.getId());

                appointmentRepository.save(appointment);

                return ResponseEntity.ok(patient);
            }


            // ==========================================
            // 3. EMAIL SE EXISTING PATIENT CHECK
            // ==========================================
            if (
                    appointment.getEmail() != null &&
                    !appointment.getEmail().trim().isEmpty() &&
                    patient.getEmail() != null &&
                    !patient.getEmail().trim().isEmpty() &&
                    appointment.getEmail()
                            .trim()
                            .equalsIgnoreCase(
                                    patient.getEmail().trim()
                            )
            ) {

                // Existing patient se appointment link
                appointment.setPatientId(patient.getId());

                appointmentRepository.save(appointment);

                return ResponseEntity.ok(patient);
            }
        }


        // ==========================================
        // 4. NAME + PHONE SE EXTRA SAFETY CHECK
        // ==========================================
        for (Patient patient : patients) {

            if (
                    appointment.getPatient() != null &&
                    !appointment.getPatient().trim().isEmpty() &&
                    patient.getName() != null &&
                    appointment.getPatient()
                            .trim()
                            .equalsIgnoreCase(
                                    patient.getName().trim()
                            ) &&
                    appointment.getPhone() != null &&
                    patient.getPhone() != null &&
                    appointment.getPhone()
                            .trim()
                            .equals(patient.getPhone().trim())
            ) {

                appointment.setPatientId(patient.getId());

                appointmentRepository.save(appointment);

                return ResponseEntity.ok(patient);
            }
        }


        // ==========================================
        // 5. NAYA PATIENT CREATE KARO
        // ==========================================
        Patient newPatient = new Patient();

        newPatient.setName(
                appointment.getPatient()
        );

        newPatient.setAge(
                appointment.getAge()
        );

        newPatient.setGender(
                appointment.getGender()
        );

        newPatient.setPhone(
                appointment.getPhone()
        );

        newPatient.setEmail(
                appointment.getEmail()
        );

        newPatient.setAddress(
                appointment.getAddress()
        );

        newPatient.setBloodGroup(
                appointment.getBloodGroup()
        );


        // Patient save karo
        Patient savedPatient =
                patientRepository.save(newPatient);


        // ==========================================
        // 6. APPOINTMENT KO NAYE PATIENT SE LINK KARO
        // ==========================================
        appointment.setPatientId(
                savedPatient.getId()
        );

        appointmentRepository.save(appointment);


        // Naya patient return karo
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(savedPatient);
    }


    // ==========================================
    // DELETE APPOINTMENT
    // ==========================================
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteAppointment(
            @PathVariable Long id
    ) {

        if (!appointmentRepository.existsById(id)) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body("Appointment not found");
        }

        appointmentRepository.deleteById(id);

        return ResponseEntity.ok(
                "Appointment deleted successfully"
        );
    }
}