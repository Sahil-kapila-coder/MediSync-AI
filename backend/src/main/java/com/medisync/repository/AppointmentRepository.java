package com.medisync.repository;

import com.medisync.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AppointmentRepository
        extends JpaRepository<Appointment, Long> {

    long countByPatientId(Long patientId);
}