package com.webresume.graph.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.webresume.entity.Resume;
import com.webresume.entity.ResumeBlock;
import com.webresume.graph.node.*;
import com.webresume.graph.relationship.*;
import com.webresume.graph.repository.*;
import com.webresume.repository.ResumeBlockRepository;
import com.webresume.repository.ResumeRepository;
import com.webresume.repository.UserRepository;
import com.webresume.entity.User;
import org.neo4j.driver.Driver;
import org.neo4j.driver.Session;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
@ConditionalOnProperty(name = "graph.enabled", havingValue = "true")
public class GraphSyncService {

    private final ResumeRepository resumeRepository;
    private final ResumeBlockRepository resumeBlockRepository;
    private final UserRepository userRepository;
    private final PersonNodeRepository personNodeRepository;
    private final SkillNodeRepository skillNodeRepository;
    private final CompanyNodeRepository companyNodeRepository;
    private final PositionNodeRepository positionNodeRepository;
    private final SchoolNodeRepository schoolNodeRepository;
    private final ProjectNodeRepository projectNodeRepository;
    private final CertificationNodeRepository certificationNodeRepository;
    private final NameNormalizationService normalizationService;
    private final Driver neo4jDriver;
    private final ObjectMapper objectMapper;

    private static final List<String> LEVEL_ORDER = List.of(
            "intern", "junior", "mid", "senior", "lead", "staff", "manager", "director", "vp", "c-level");

    public GraphSyncService(
            ResumeRepository resumeRepository,
            ResumeBlockRepository resumeBlockRepository,
            UserRepository userRepository,
            PersonNodeRepository personNodeRepository,
            SkillNodeRepository skillNodeRepository,
            CompanyNodeRepository companyNodeRepository,
            PositionNodeRepository positionNodeRepository,
            SchoolNodeRepository schoolNodeRepository,
            ProjectNodeRepository projectNodeRepository,
            CertificationNodeRepository certificationNodeRepository,
            NameNormalizationService normalizationService,
            Driver neo4jDriver) {
        this.resumeRepository = resumeRepository;
        this.resumeBlockRepository = resumeBlockRepository;
        this.userRepository = userRepository;
        this.personNodeRepository = personNodeRepository;
        this.skillNodeRepository = skillNodeRepository;
        this.companyNodeRepository = companyNodeRepository;
        this.positionNodeRepository = positionNodeRepository;
        this.schoolNodeRepository = schoolNodeRepository;
        this.projectNodeRepository = projectNodeRepository;
        this.certificationNodeRepository = certificationNodeRepository;
        this.normalizationService = normalizationService;
        this.neo4jDriver = neo4jDriver;
        this.objectMapper = new ObjectMapper();
    }

    @Async("graphExecutor")
    public void syncResumeToGraph(Long resumeId, Long userId) {
        Resume resume = resumeRepository.findById(resumeId).orElse(null);
        if (resume == null) return;

        PersonNode person = personNodeRepository.findByUserId(userId)
                .orElseGet(() -> {
                    PersonNode p = new PersonNode(userId);
                    return personNodeRepository.save(p);
                });

        person.getSkills().clear();
        person.getCompanies().clear();
        person.getPositions().clear();
        person.getSchools().clear();
        person.getProjects().clear();
        person.getCertifications().clear();

        List<ResumeBlock> blocks = resumeBlockRepository.findByResumeIdOrderByBlockOrderAsc(resumeId);

        // Collect skill groups for SKILL_RELATED_TO generation
        Map<String, List<String>> skillsByCategory = new HashMap<>();
        List<List<String>> skillsByProject = new ArrayList<>();
        // Collect positions in chronological order for NEXT_POSITION generation
        List<PositionEntry> positionEntries = new ArrayList<>();

        for (ResumeBlock block : blocks) {
            try {
                JsonNode data = objectMapper.readTree(block.getData());
                switch (block.getType()) {
                    case "tagCloud" -> parseTagCloud(person, data, skillsByCategory);
                    case "timeline" -> parseTimeline(person, data, positionEntries);
                    case "projects" -> parseProjects(person, data, skillsByProject);
                    case "certificates" -> parseCertificates(person, data);
                }
            } catch (Exception e) {
                // Skip malformed blocks
            }
        }

        personNodeRepository.save(person);

        // Build SKILL_RELATED_TO edges from co-occurrence
        buildSkillRelations(skillsByCategory, skillsByProject);

        // Build NEXT_POSITION edges from position chronology
        buildPositionTransitions(positionEntries);

        User user = userRepository.findById(userId).orElse(null);
        if (user != null) {
            user.setLastGraphSyncAt(LocalDateTime.now());
            userRepository.save(user);
        }
    }

    private void parseTagCloud(PersonNode person, JsonNode data, Map<String, List<String>> skillsByCategory) {
        JsonNode categories = data.get("categories");
        if (categories == null || !categories.isArray()) return;

        for (JsonNode cat : categories) {
            String category = cat.has("category") ? cat.get("category").asText() : "";
            JsonNode items = cat.get("items");
            if (items == null || !items.isArray()) continue;

            List<String> categorySkills = skillsByCategory.computeIfAbsent(category, k -> new ArrayList<>());

            for (JsonNode item : items) {
                String skillName = normalizationService.normalizeSkillName(item.asText());
                if (skillName.isEmpty()) continue;

                SkillNode skill = skillNodeRepository.findByName(skillName)
                        .orElseGet(() -> skillNodeRepository.save(new SkillNode(skillName, category)));

                person.getSkills().add(new HasSkillRelationship(skill, null, "resume"));
                categorySkills.add(skillName);
            }
        }
    }

    private void parseTimeline(PersonNode person, JsonNode data, List<PositionEntry> positionEntries) {
        String variant = data.has("variant") ? data.get("variant").asText() : "generic";
        JsonNode entries = data.get("entries");
        if (entries == null || !entries.isArray()) return;

        for (JsonNode entry : entries) {
            String title = entry.has("title") ? entry.get("title").asText() : "";
            String subtitle = entry.has("subtitle") ? entry.get("subtitle").asText() : "";
            String startDate = entry.has("startDate") ? entry.get("startDate").asText() : "";
            String endDate = entry.has("endDate") ? entry.get("endDate").asText() : "";

            if ("work".equals(variant)) {
                String companyName = normalizationService.normalizeCompanyName(subtitle);
                if (!companyName.isEmpty()) {
                    CompanyNode company = companyNodeRepository.findByName(companyName)
                            .orElseGet(() -> companyNodeRepository.save(new CompanyNode(companyName)));
                    person.getCompanies().add(new WorkedAtRelationship(company, title, startDate, endDate));
                }

                String posTitle = normalizationService.normalizePositionTitle(title);
                if (!posTitle.isEmpty()) {
                    String level = normalizationService.inferPositionLevel(title);
                    PositionNode position = positionNodeRepository.findByTitle(posTitle)
                            .orElseGet(() -> {
                                PositionNode p = new PositionNode(posTitle);
                                p.setLevel(level);
                                return positionNodeRepository.save(p);
                            });
                    person.getPositions().add(new HeldPositionRelationship(position, companyName, startDate, endDate));
                    positionEntries.add(new PositionEntry(posTitle, level, startDate));
                }
            } else if ("education".equals(variant)) {
                String schoolName = normalizationService.normalizeSchoolName(subtitle);
                if (!schoolName.isEmpty()) {
                    SchoolNode school = schoolNodeRepository.findByName(schoolName)
                            .orElseGet(() -> schoolNodeRepository.save(new SchoolNode(schoolName)));
                    String meta = entry.has("meta") ? entry.get("meta").asText() : "";
                    person.getSchools().add(new StudiedAtRelationship(school, title, meta, startDate, endDate));
                }
            }
        }
    }

    private void parseProjects(PersonNode person, JsonNode data, List<List<String>> skillsByProject) {
        JsonNode entries = data.get("entries");
        if (entries == null || !entries.isArray()) return;

        for (JsonNode entry : entries) {
            String name = entry.has("name") ? entry.get("name").asText() : "";
            if (name.isEmpty()) continue;

            String desc = entry.has("description") ? entry.get("description").asText() : "";
            ProjectNode project = projectNodeRepository.findByName(name)
                    .orElseGet(() -> projectNodeRepository.save(new ProjectNode(name, desc)));

            person.getProjects().add(new WorkedOnRelationship(project, null));

            JsonNode techs = entry.get("technologies");
            if (techs != null && techs.isArray()) {
                List<String> projectSkills = new ArrayList<>();
                for (JsonNode tech : techs) {
                    String skillName = normalizationService.normalizeSkillName(tech.asText());
                    if (!skillName.isEmpty()) {
                        SkillNode skill = skillNodeRepository.findByName(skillName)
                                .orElseGet(() -> skillNodeRepository.save(new SkillNode(skillName, "technology")));
                        person.getSkills().add(new HasSkillRelationship(skill, null, "project"));
                        projectSkills.add(skillName);
                    }
                }
                if (projectSkills.size() > 1) {
                    skillsByProject.add(projectSkills);
                }
            }
        }
    }

    private void parseCertificates(PersonNode person, JsonNode data) {
        JsonNode entries = data.get("entries");
        if (entries == null || !entries.isArray()) return;

        for (JsonNode entry : entries) {
            String name = entry.has("name") ? entry.get("name").asText() : "";
            String issuer = entry.has("issuer") ? entry.get("issuer").asText() : "";
            String date = entry.has("date") ? entry.get("date").asText() : "";
            if (name.isEmpty()) continue;

            CertificationNode cert = certificationNodeRepository.findByNameAndIssuer(name, issuer)
                    .orElseGet(() -> certificationNodeRepository.save(new CertificationNode(name, issuer)));

            person.getCertifications().add(new HasCertificationRelationship(cert, date));
        }
    }

    public void deleteUserGraph(Long userId) {
        personNodeRepository.deletePersonAndRelationships(userId);
    }

    /**
     * Creates SKILL_RELATED_TO edges between skills that co-occur
     * in the same category or the same project.
     */
    private void buildSkillRelations(Map<String, List<String>> skillsByCategory, List<List<String>> skillsByProject) {
        Set<String> processedPairs = new HashSet<>();

        try (Session session = neo4jDriver.session()) {
            // Same-category skills get a moderate strength
            for (List<String> skills : skillsByCategory.values()) {
                createPairwiseRelations(session, skills, 0.6, processedPairs);
            }

            // Same-project skills get a stronger link
            for (List<String> skills : skillsByProject) {
                createPairwiseRelations(session, skills, 0.8, processedPairs);
            }
        }
    }

    private void createPairwiseRelations(Session session, List<String> skills, double strength, Set<String> processedPairs) {
        for (int i = 0; i < skills.size(); i++) {
            for (int j = i + 1; j < skills.size(); j++) {
                String a = skills.get(i);
                String b = skills.get(j);
                if (a.equals(b)) continue;

                String pairKey = a.compareTo(b) < 0 ? a + "|" + b : b + "|" + a;
                if (processedPairs.contains(pairKey)) continue;
                processedPairs.add(pairKey);

                session.run("""
                    MATCH (s1:Skill {name: $a}), (s2:Skill {name: $b})
                    MERGE (s1)-[r:SKILL_RELATED_TO]-(s2)
                    ON CREATE SET r.strength = $strength
                    ON MATCH SET r.strength = CASE WHEN r.strength < $strength THEN $strength ELSE r.strength END
                """, Map.of("a", a, "b", b, "strength", strength));
            }
        }
    }

    /**
     * Creates NEXT_POSITION edges between consecutive positions
     * based on chronological order (startDate) from the resume.
     * Also infers upward transitions based on level hierarchy.
     */
    private void buildPositionTransitions(List<PositionEntry> positionEntries) {
        if (positionEntries.size() < 2) return;

        // Sort by startDate ascending (earlier positions first)
        positionEntries.sort(Comparator.comparing(e -> e.startDate() != null ? e.startDate() : ""));

        try (Session session = neo4jDriver.session()) {
            for (int i = 0; i < positionEntries.size() - 1; i++) {
                PositionEntry from = positionEntries.get(i);
                PositionEntry to = positionEntries.get(i + 1);

                if (from.title().equals(to.title())) continue;

                double avgYears = estimateTransitionYears(from.startDate(), to.startDate());

                session.run("""
                    MATCH (p1:Position {title: $fromTitle}), (p2:Position {title: $toTitle})
                    MERGE (p1)-[r:NEXT_POSITION]->(p2)
                    ON CREATE SET r.frequency = 1, r.avgTransitionYears = $avgYears
                    ON MATCH SET r.frequency = r.frequency + 1,
                                 r.avgTransitionYears = (r.avgTransitionYears * (r.frequency - 1) + $avgYears) / r.frequency
                """, Map.of("fromTitle", from.title(), "toTitle", to.title(), "avgYears", avgYears));
            }

            // Also create level-based inference: if we see a clear level jump,
            // reinforce the edge with higher frequency weight
            for (int i = 0; i < positionEntries.size() - 1; i++) {
                PositionEntry from = positionEntries.get(i);
                PositionEntry to = positionEntries.get(i + 1);
                int fromIdx = LEVEL_ORDER.indexOf(from.level());
                int toIdx = LEVEL_ORDER.indexOf(to.level());
                if (fromIdx >= 0 && toIdx > fromIdx) {
                    // Valid upward progression — boost frequency
                    session.run("""
                        MATCH (p1:Position {title: $fromTitle})-[r:NEXT_POSITION]->(p2:Position {title: $toTitle})
                        SET r.frequency = r.frequency + 1
                    """, Map.of("fromTitle", from.title(), "toTitle", to.title()));
                }
            }
        }
    }

    private double estimateTransitionYears(String fromStart, String toStart) {
        if (fromStart == null || toStart == null || fromStart.isEmpty() || toStart.isEmpty()) {
            return 2.0;
        }
        try {
            int fromYear = Integer.parseInt(fromStart.substring(0, 4));
            int toYear = Integer.parseInt(toStart.substring(0, 4));
            double diff = toYear - fromYear;
            return diff > 0 ? diff : 2.0;
        } catch (Exception e) {
            return 2.0;
        }
    }

    private record PositionEntry(String title, String level, String startDate) {}
}
