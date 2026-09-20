package com.employee.rating.repository;

import com.employee.rating.entity.Request;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RequestRepository extends JpaRepository<Request, Long> {
    List<Request> findByEmployeeId(Long employeeId);
    List<Request> findByCompanyId(Long companyId);
}