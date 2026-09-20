package com.employee.rating.controller;

import com.employee.rating.entity.Job;
import com.employee.rating.service.JobService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/jobs")
public class JobController {

    @Autowired
    private JobService jobService;

    // Post a new job
    @PostMapping
    public Job postJob(@RequestBody Job job) {
        return jobService.postJob(job);
    }

    // Get all jobs
    @GetMapping
    public List<Job> getAllJobs() {
        return jobService.getAllJobs();
    }

    // Get one job by ID
    @GetMapping("/{id}")
    public Job getJobById(@PathVariable Long id) {
        return jobService.getJobById(id);
    }

    // Get jobs posted by a particular company
    @GetMapping("/company/{companyId}")
    public List<Job> getJobsByCompanyId(@PathVariable Long companyId) {
        return jobService.getJobsByCompanyId(companyId);
    }

    // Get only open jobs (for employees to browse)
    @GetMapping("/open")
    public List<Job> getOpenJobs() {
        return jobService.getOpenJobs();
    }

    // Close a job
    @PutMapping("/{id}/close")
    public Job closeJob(@PathVariable Long id) {
        return jobService.closeJob(id);
    }

    // Delete a job
    @DeleteMapping("/{id}")
    public String deleteJob(@PathVariable Long id) {
        jobService.deleteJob(id);
        return "Job deleted successfully";
    }
}