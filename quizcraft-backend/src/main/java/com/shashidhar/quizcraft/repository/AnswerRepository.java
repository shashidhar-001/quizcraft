package com.shashidhar.quizcraft.repository;

import com.shashidhar.quizcraft.model.Answer;
import com.shashidhar.quizcraft.model.Attempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

// AnswerRepository.java
@Repository
public interface AnswerRepository extends JpaRepository<Answer, Long> {
    List<Answer> findByAttempt(Attempt attempt);
}