package com.shashidhar.quizcraft.repository;

import com.shashidhar.quizcraft.model.Quiz;
import com.shashidhar.quizcraft.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

// QuizRepository.java
@Repository
public interface QuizRepository extends JpaRepository<Quiz, Long> {
    List<Quiz> findByCreatedBy(User user);
    List<Quiz> findByIsPublicTrue();
}