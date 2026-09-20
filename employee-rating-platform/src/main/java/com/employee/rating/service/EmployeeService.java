package com.employee.rating.service;

import com.employee.rating.entity.Employee;
import com.employee.rating.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EmployeeService {

    @Autowired
    private EmployeeRepository employeeRepository;

    public Employee saveEmployee(Employee employee) {
        return employeeRepository.save(employee);
    }

    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    public List<Employee> getEmployeesByCompanyId(Long companyId) {
        return employeeRepository.findByCompanyId(companyId);
    }

    public Employee getEmployeeById(Long id) {
        return employeeRepository.findById(id).orElse(null);
    }

    public void deleteEmployee(Long id) {
        employeeRepository.deleteById(id);
    }

    public Employee updateEmployee(Long id, Employee employee) {
        Employee existingEmployee = employeeRepository.findById(id).orElse(null);

        if (existingEmployee != null) {
            existingEmployee.setName(employee.getName());
            existingEmployee.setEmail(employee.getEmail());
            existingEmployee.setDepartment(employee.getDepartment());
            existingEmployee.setRating(employee.getRating());
            existingEmployee.setCompany(employee.getCompany());
            existingEmployee.setContact(employee.getContact());
            existingEmployee.setState(employee.getState());
            existingEmployee.setEducation(employee.getEducation());
            existingEmployee.setSkills(employee.getSkills());
            existingEmployee.setJobRole(employee.getJobRole());
            existingEmployee.setAboutMe(employee.getAboutMe());

            return employeeRepository.save(existingEmployee);
        }

        return null;
    }
}