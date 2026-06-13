package com.webresume.graph.service;

import com.webresume.graph.dto.CareerPathResponse;
import com.webresume.graph.repository.PositionNodeRepository;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@ConditionalOnProperty(name = "graph.enabled", havingValue = "true")
public class CareerPathService {

    private final PositionNodeRepository positionNodeRepository;

    public CareerPathService(PositionNodeRepository positionNodeRepository) {
        this.positionNodeRepository = positionNodeRepository;
    }

    public CareerPathResponse findCareerPath(String fromPosition, String toPosition) {
        List<PositionNodeRepository.PositionPathProjection> path =
                positionNodeRepository.findShortestCareerPath(
                        fromPosition.toLowerCase(), toPosition.toLowerCase());

        List<CareerPathResponse.PathPosition> positions = path.stream()
                .map(p -> new CareerPathResponse.PathPosition(p.getTitle(), p.getLevel()))
                .collect(Collectors.toList());

        return new CareerPathResponse(positions);
    }

    public List<CareerPathResponse.Transition> getCommonTransitions(String position) {
        return positionNodeRepository.findCommonTransitions(position.toLowerCase()).stream()
                .map(t -> new CareerPathResponse.Transition(
                        t.getTitle(), t.getLevel(), t.getFrequency(), t.getAvgYears()))
                .collect(Collectors.toList());
    }
}
