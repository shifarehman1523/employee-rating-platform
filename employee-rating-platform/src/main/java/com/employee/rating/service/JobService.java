package com.employee.rating.service;

import com.employee.rating.entity.Job;
import com.employee.rating.repository.JobRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class JobService {

    @Autowired
    private JobRepository jobRepository;

    // Post a new job
    public Job postJob(Job job) {
        job.setStatus("OPEN");
        return jobRepository.save(job);
    }

    // Get all jobs
    public List<Job> getAllJobs() {
        return jobRepository.findAll();
    }

    // Get one job by ID
    public Job getJobById(Long id) {
        return jobRepository.findById(id).orElse(null);
    }

    // Get jobs posted by a particular company
    public List<Job> getJobsByCompanyId(Long companyId) {
        return jobRepository.findByCompanyId(companyId);
    }

    // Get only open jobs (for employees to browse)
    public List<Job> getOpenJobs() {
        return jobRepository.findByStatus("OPEN");
    }

    // Close a job
    public Job closeJob(Long id) {
        Job job = jobRepository.findById(id).orElse(null);
        if (job != null) {
            job.setStatus("CLOSED");
            return jobRepository.save(job);
        }
        return null;
    }

    // Delete a job
    public void deleteJob(Long id) {
        jobRepository.deleteById(id);
    }
}