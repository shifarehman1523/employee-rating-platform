package com.employee.rating.service;

import com.employee.rating.entity.Rating;
import com.employee.rating.repository.RatingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RatingService {

    @Autowired
    private RatingRepository ratingRepository;

    // Add a rating
    public Rating saveRating(Rating rating) {
        return ratingRepository.save(rating);
    }

    // Get all ratings
    public List<Rating> getAllRatings() {
        return ratingRepository.findAll();
    }

    // Get ratings for a particular employee
    public List<Rating> getRatingsByEmployeeId(Long employeeId) {
        return ratingRepository.findByEmployeeId(employeeId);
    }
    // Calculate average rating for an employee
    public double getAverageRatingByEmployeeId(Long employeeId) {
        List<Rating> ratings = ratingRepository.findByEmployeeId(employeeId);

        if (ratings.isEmpty()) {
            return 0.0;
        }

        double total = 0;

        for (Rating rating : ratings) {
            total += rating.getRating();
        }

        return total / ratings.size();
    }
    // Update a rating
    public Rating updateRating(Long id, Rating updatedRating) {
        Rating existingRating = ratingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Rating not found"));

        existingRating.setEmployeeId(updatedRating.getEmployeeId());
        existingRating.setReviewerName(updatedRating.getReviewerName());
        existingRating.setReviewerEmail(updatedRating.getReviewerEmail());
        existingRating.setReviewerRole(updatedRating.getReviewerRole());
        existingRating.setRating(updatedRating.getRating());
        existingRating.setComment(updatedRating.getComment());

        return ratingRepository.save(existingRating);
    }

    // Delete a rating
    public void deleteRating(Long id) {
        ratingRepository.deleteById(id);
    }
}