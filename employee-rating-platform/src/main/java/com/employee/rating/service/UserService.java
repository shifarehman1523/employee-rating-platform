package com.employee.rating.service;

import com.employee.rating.entity.Company;
import com.employee.rating.entity.Employee;
import com.employee.rating.entity.User;
import com.employee.rating.repository.CompanyRepository;
import com.employee.rating.repository.EmployeeRepository;
import com.employee.rating.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private CompanyRepository companyRepository;

    public User saveUser(User user) {

        if (user.getCompany() != null && user.getCompany().getName() != null) {

            String companyName = user.getCompany().getName().trim();

            Optional<Company> existingCompany =
                    companyRepository.findByNameIgnoreCase(companyName);

            if (existingCompany.isPresent()) {
                user.setCompany(existingCompany.get());
            } else {
                Company newCompany = user.getCompany();
                newCompany.setName(companyName);
                newCompany.setStatus("PENDING");

                Company savedCompany = companyRepository.save(newCompany);
                user.setCompany(savedCompany);
            }
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));

        User savedUser = userRepository.save(user);

        if ("EMPLOYEE".equalsIgnoreCase(user.getRole())) {

            Employee employee = new Employee();

            employee.setName(user.getName());
            employee.setEmail(user.getEmail());

            if (user.getDepartment() != null &&
                    !user.getDepartment().trim().isEmpty()) {
                employee.setDepartment(user.getDepartment());
            } else {
                employee.setDepartment("Not specified");
            }

            employee.setRating(0.0);

            employee.setCompany(user.getCompany());

            employeeRepository.save(employee);
        }

        return savedUser;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User getUserById(Long id) {
        return userRepository.findById(id).orElse(null);
    }

    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }

    public User loginUser(String email, String password) {

        User user = userRepository.findByEmail(email).orElse(null);

        if (user != null &&
                passwordEncoder.matches(password, user.getPassword())) {
            return user;
        }

        return null;
    }

    public User updateProfile(Long id, User profileData) {

        User existingUser = userRepository.findById(id).orElse(null);

        if (existingUser == null) {
            return null;
        }

        existingUser.setName(profileData.getName());
        existingUser.setContact(profileData.getContact());
        existingUser.setState(profileData.getState());
        existingUser.setEducation(profileData.getEducation());
        existingUser.setSkills(profileData.getSkills());
        existingUser.setJobRole(profileData.getJobRole());
        existingUser.setAboutMe(profileData.getAboutMe());

        if (profileData.getDepartment() != null &&
                !profileData.getDepartment().trim().isEmpty()) {
            existingUser.setDepartment(profileData.getDepartment());
        }

        return userRepository.save(existingUser);
    }
}