package com.employee.rating.service;

import com.employee.rating.entity.Request;
import com.employee.rating.repository.RequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class RequestService {

    @Autowired
    private RequestRepository requestRepository;

    public Request createRequest(Request request) {
        request.setStatus("PENDING");

        if (request.getAppliedAt() == null) {
            request.setAppliedAt(LocalDateTime.now());
        }

        return requestRepository.save(request);
    }

    public List<Request> getAllRequests() {
        return requestRepository.findAll();
    }

    public Request getRequestById(Long id) {
        return requestRepository.findById(id).orElse(null);
    }

    public List<Request> getRequestsByEmployeeId(Long employeeId) {
        return requestRepository.findByEmployeeId(employeeId);
    }

    public List<Request> getRequestsByCompanyId(Long companyId) {
        return requestRepository.findByCompanyId(companyId);
    }

    public Request acceptRequest(Long id) {
        Request request = requestRepository.findById(id).orElse(null);

        if (request != null) {
            request.setStatus("ACCEPTED");
            return requestRepository.save(request);
        }

        return null;
    }

    public Request rejectRequest(Long id) {
        Request request = requestRepository.findById(id).orElse(null);

        if (request != null) {
            request.setStatus("REJECTED");
            return requestRepository.save(request);
        }

        return null;
    }

    public void deleteRequest(Long id) {
        requestRepository.deleteById(id);
    }
}