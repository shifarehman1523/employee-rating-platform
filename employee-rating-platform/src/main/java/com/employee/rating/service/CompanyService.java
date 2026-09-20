package com.employee.rating.service;

import com.employee.rating.entity.Company;
import com.employee.rating.repository.CompanyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CompanyService {

    @Autowired
    private CompanyRepository companyRepository;

    // Register a new company
    public Company registerCompany(Company company) {
        company.setStatus("PENDING");
        return companyRepository.save(company);
    }

    // Get all companies
    public List<Company> getAllCompanies() {
        return companyRepository.findAll();
    }

    // Get one company by ID
    public Company getCompanyById(Long id) {
        return companyRepository.findById(id).orElse(null);
    }

    // Find company by name
    public Optional<Company> findByName(String name) {
        return companyRepository.findByNameIgnoreCase(name);
    }

    // Admin approves a company
    public Company approveCompany(Long id) {
        Company company = companyRepository.findById(id).orElse(null);

        if (company != null) {
            company.setStatus("APPROVED");
            return companyRepository.save(company);
        }

        return null;
    }

    // Admin rejects a company
    public Company rejectCompany(Long id) {
        Company company = companyRepository.findById(id).orElse(null);

        if (company != null) {
            company.setStatus("REJECTED");
            return companyRepository.save(company);
        }

        return null;
    }

    // Delete a company
    public void deleteCompany(Long id) {
        companyRepository.deleteById(id);
    }
}