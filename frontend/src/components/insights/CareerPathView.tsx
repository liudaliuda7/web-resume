'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Box, LinearProgress, Typography, Stack, Chip } from '@mui/material';
import { CareerPathData, CareerTransition } from '@/types/insights';

interface Props {
  pathData: CareerPathData | null;
  transitions: CareerTransition[];
  pathLoading: boolean;
  transitionsLoading: boolean;
}

export function CareerPathView({ pathData, transitions, pathLoading, transitionsLoading }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!pathData || !svgRef.current || pathData.positions.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = 600;
    const height = 80;
    const padding = 40;

    svg.attr('width', width).attr('height', height);

    const positions = pathData.positions;
    const xScale = d3.scaleLinear()
      .domain([0, positions.length - 1])
      .range([padding, width - padding]);

    svg.append('g')
      .selectAll('line')
      .data(positions.slice(1))
      .join('line')
      .attr('x1', (_, i) => xScale(i))
      .attr('y1', height / 2)
      .attr('x2', (_, i) => xScale(i + 1))
      .attr('y2', height / 2)
      .attr('stroke', '#1976d2')
      .attr('stroke-width', 3)
      .attr('marker-end', 'url(#arrowhead)');

    svg.append('defs').append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '0 0 10 10')
      .attr('refX', 8)
      .attr('refY', 5)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M 0 0 L 10 5 L 0 10 z')
      .attr('fill', '#1976d2');

    svg.append('g')
      .selectAll('circle')
      .data(positions)
      .join('circle')
      .attr('cx', (_, i) => xScale(i))
      .attr('cy', height / 2)
      .attr('r', 8)
      .attr('fill', (_, i) => i === 0 ? '#4caf50' : i === positions.length - 1 ? '#f44336' : '#1976d2');

    svg.append('g')
      .selectAll('text')
      .data(positions)
      .join('text')
      .attr('x', (_, i) => xScale(i))
      .attr('y', height / 2 + 25)
      .attr('text-anchor', 'middle')
      .attr('font-size', '10px')
      .attr('fill', '#333')
      .text((d) => d.title);
  }, [pathData]);

  return (
    <Box>
      {pathLoading && <LinearProgress />}

      {pathData && pathData.positions.length > 0 && (
        <Box sx={{ overflow: 'auto', mb: 2 }}>
          <svg ref={svgRef} style={{ display: 'block', margin: '0 auto' }} />
        </Box>
      )}

      {pathData && pathData.positions.length === 0 && !pathLoading && (
        <Typography color="text.secondary" variant="body2">
          No career path found between these positions.
        </Typography>
      )}

      {transitionsLoading && <LinearProgress />}

      {transitions.length > 0 && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2" gutterBottom>Common Next Moves</Typography>
          <Stack spacing={1}>
            {transitions.map((t) => (
              <Box key={t.title} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Chip label={t.title} size="small" />
                <Typography variant="caption" color="text.secondary">
                  {t.frequency} people, avg {t.avgYears?.toFixed(1) || '?'} years
                </Typography>
              </Box>
            ))}
          </Stack>
        </Box>
      )}
    </Box>
  );
}
