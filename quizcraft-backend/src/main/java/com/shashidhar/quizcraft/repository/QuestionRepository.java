package com.shashidhar.quizcraft.repository;

import com.shashidhar.quizcraft.model.Question;
import com.shashidhar.quizcraft.model.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

// QuestionRepository.java
@Repository
public interface QuestionRepository extends JpaRepository<Question, Long> {
    List<Question> findByQuizOrderByOrderIndexAsc(Quiz quiz);
}