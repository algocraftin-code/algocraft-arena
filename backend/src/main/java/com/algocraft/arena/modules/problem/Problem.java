package com.algocraft.arena.modules.problem;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "problems")
public class Problem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String slug;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, length = 20)
    private String difficulty;

    @Column(nullable = false, length = 60)
    private String category;

    @Column(nullable = false, length = 40)
    private String sheet = "ALGOCRAFT_CORE";

    @Column(name = "is_pro", nullable = false)
    private boolean pro = false;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "constraints_text", nullable = false, columnDefinition = "TEXT")
    private String constraintsText;

    @Column(name = "starter_java", nullable = false, columnDefinition = "TEXT")
    private String starterJava;

    @Column(name = "starter_js", nullable = false, columnDefinition = "TEXT")
    private String starterJs;

    @Column(name = "starter_python", nullable = false, columnDefinition = "TEXT")
    private String starterPython;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getSheet() { return sheet; }
    public void setSheet(String sheet) { this.sheet = sheet; }
    public boolean isPro() { return pro; }
    public void setPro(boolean pro) { this.pro = pro; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getConstraintsText() { return constraintsText; }
    public void setConstraintsText(String constraintsText) { this.constraintsText = constraintsText; }
    public String getStarterJava() { return starterJava; }
    public void setStarterJava(String starterJava) { this.starterJava = starterJava; }
    public String getStarterJs() { return starterJs; }
    public void setStarterJs(String starterJs) { this.starterJs = starterJs; }
    public String getStarterPython() { return starterPython; }
    public void setStarterPython(String starterPython) { this.starterPython = starterPython; }
    public Instant getCreatedAt() { return createdAt; }
}
