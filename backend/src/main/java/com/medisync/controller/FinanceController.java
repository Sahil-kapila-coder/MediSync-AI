package com.medisync.controller;

import com.medisync.entity.Finance;
import com.medisync.repository.FinanceRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/finance")
@CrossOrigin(origins = "http://localhost:5173")
public class FinanceController {

    private final FinanceRepository financeRepository;

    public FinanceController(FinanceRepository financeRepository) {
        this.financeRepository = financeRepository;
    }

    // All income and expense transactions
    @GetMapping
    public List<Finance> getAllTransactions() {
        return financeRepository.findAll();
    }

    // Add new income or expense
    @PostMapping
    public Finance addTransaction(@RequestBody Finance finance) {
        return financeRepository.save(finance);
    }

    // Delete transaction
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteTransaction(
            @PathVariable Long id
    ) {

        if (!financeRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        financeRepository.deleteById(id);

        return ResponseEntity.ok("Transaction deleted successfully");
    }
}