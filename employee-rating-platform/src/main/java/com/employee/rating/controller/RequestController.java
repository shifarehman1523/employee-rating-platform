package com.employee.rating.controller;

import com.employee.rating.entity.Request;
import com.employee.rating.service.RequestService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/requests")
public class RequestController {

    @Autowired
    private RequestService requestService;

    // Create a new request (HR sends to employee, or employee applies to job)
    @PostMapping
    public Request createRequest(@RequestBody Request request) {
        return requestService.createRequest(request);
    }

    // Get all requests
    @GetMapping
    public List<Request> getAllRequests() {
        return requestService.getAllRequests();
    }

    // Get one request by ID
    @GetMapping("/{id}")
    public Request getRequestById(@PathVariable Long id) {
        return requestService.getRequestById(id);
    }

    // Get all requests for a particular employee
    @GetMapping("/employee/{employeeId}")
    public List<Request> getRequestsByEmployeeId(@PathVariable Long employeeId) {
        return requestService.getRequestsByEmployeeId(employeeId);
    }

    // Get all requests for a particular company
    @GetMapping("/company/{companyId}")
    public List<Request> getRequestsByCompanyId(@PathVariable Long companyId) {
        return requestService.getRequestsByCompanyId(companyId);
    }

    // Accept a request
    @PutMapping("/{id}/accept")
    public Request acceptRequest(@PathVariable Long id) {
        return requestService.acceptRequest(id);
    }

    // Reject a request
    @PutMapping("/{id}/reject")
    public Request rejectRequest(@PathVariable Long id) {
        return requestService.rejectRequest(id);
    }

    // Delete a request
    @DeleteMapping("/{id}")
    public String deleteRequest(@PathVariable Long id) {
        requestService.deleteRequest(id);
        return "Request deleted successfully";
    }
}