package com.employee.rating.controller;

import com.employee.rating.entity.Rating;
import com.employee.rating.service.RatingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/ratings")
public class RatingController {

    @Autowired
    private RatingService ratingService;

    // Add a rating
    @PostMapping
    public Rating addRating(@RequestBody Rating rating) {
        return ratingService.saveRating(rating);
    }

    // Get all ratings
    @GetMapping
    public List<Rating> getAllRatings() {
        return ratingService.getAllRatings();
    }

    // Get ratings for a particular employee
    @GetMapping("/employee/{employeeId}")
    public List<Rating> getRatingsByEmployee(
            @PathVariable Long employeeId) {
        return ratingService.getRatingsByEmployeeId(employeeId);
    }
    // Get average rating for a particular employee
    @GetMapping("/employee/{employeeId}/average")
    public double getAverageRating(
            @PathVariable Long employeeId) {
        return ratingService.getAverageRatingByEmployeeId(employeeId);
    }
    // Update a rating
    @PutMapping("/{id}")
    public Rating updateRating(
            @PathVariable Long id,
            @RequestBody Rating rating) {
        return ratingService.updateRating(id, rating);
    }

    // Delete a rating
    @DeleteMapping("/{id}")
    public String deleteRating(@PathVariable Long id) {
        ratingService.deleteRating(id);
        return "Rating deleted successfully";
    }
}