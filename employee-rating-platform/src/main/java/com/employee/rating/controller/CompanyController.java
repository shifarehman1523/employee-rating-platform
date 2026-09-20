package com.employee.rating.controller;

import com.employee.rating.entity.Company;
import com.employee.rating.service.CompanyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/companies")
public class CompanyController {
    @Autowired
    private CompanyService companyService;

    // Register a new company
    @PostMapping
    public Company registerCompany(@RequestBody Company company) {
        return companyService.registerCompany(company);
    }

    // Get all companies
    @GetMapping
    public List<Company> getAllCompanies() {
        return companyService.getAllCompanies();
    }

    // Get one company by ID
    @GetMapping("/{id}")
    public Company getCompanyById(@PathVariable Long id) {
        return companyService.getCompanyById(id);
    }

    // Admin approves a company
    @PutMapping("/{id}/approve")
    public Company approveCompany(@PathVariable Long id) {
        return companyService.approveCompany(id);
    }

    // Admin rejects a company
    @PutMapping("/{id}/reject")
    public Company rejectCompany(@PathVariable Long id) {
        return companyService.rejectCompany(id);
    }

    // Delete a company
    @DeleteMapping("/{id}")
    public String deleteCompany(@PathVariable Long id) {
        companyService.deleteCompany(id);
        return "Company deleted successfully";
    }
}