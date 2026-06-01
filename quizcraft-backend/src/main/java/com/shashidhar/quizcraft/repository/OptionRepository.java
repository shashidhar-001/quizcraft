package com.shashidhar.quizcraft.repository;

import com.shashidhar.quizcraft.model.Option;
import com.shashidhar.quizcraft.model.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

// OptionRepository.java
@Repository
public interface OptionRepository extends JpaRepository<Option, Long> {
    List<Option> findByQuestion(Question question);
//    void deleteAll(List<Option> options);
}