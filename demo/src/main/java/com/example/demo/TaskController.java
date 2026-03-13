// src/main/java/com/example/demo/TaskController.java
package com.example.demo;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    private String title;
    private String body;
}

interface TaskRepository extends JpaRepository<Task, Long> {
}

@Data
@AllArgsConstructor
class TaskResponse {
    private String message;
}

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/tasks")
@RequiredArgsConstructor
public class TaskController {

    private static final Logger log = LoggerFactory.getLogger(TaskController.class);

    private final TaskRepository repository;

    @PostMapping
    public TaskResponse addNewTask(@RequestBody Task task) {
        log.info("タスク追加を開始するにょ🐮 {}", task);
        repository.save(task);
        log.info("タスクを追加したにょ🐮");
        return new TaskResponse("成功だにょ🐮");
    }

    @GetMapping
    public List<Task> showAllTasks() {
        log.info("タスク一覧を返すにょ🐮");
        return repository.findAll();
    }

    @PatchMapping
    public TaskResponse updateTask(@RequestBody Task task) {
        log.info("更新開始にょ🐮");

        Task existingTask = findTaskById(task.getId());
        existingTask.setTitle(task.getTitle());
        existingTask.setBody(task.getBody());

        repository.save(existingTask);
        return new TaskResponse("成功だにょ🐮");
    }

    @DeleteMapping("/{id}")
    public TaskResponse deleteTask(@PathVariable long id) {
        log.info("削除するにょ🐮 id={}", id);
        repository.deleteById(id);
        return new TaskResponse("成功だにょ🐮");
    }

    private Task findTaskById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("見つからないにょ🐮"));
    }
}