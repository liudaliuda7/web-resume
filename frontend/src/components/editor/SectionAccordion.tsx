'use client';

import { Accordion, AccordionSummary, AccordionDetails, Typography } from '@mui/material';
import { ExpandMore } from '@mui/icons-material';

interface SectionAccordionProps {
  title: string;
  defaultExpanded?: boolean;
  children: React.ReactNode;
}

export function SectionAccordion({ title, defaultExpanded = false, children }: SectionAccordionProps) {
  return (
    <Accordion defaultExpanded={defaultExpanded} className="mb-3">
      <AccordionSummary expandIcon={<ExpandMore />}>
        <Typography variant="subtitle1" className="font-semibold">
          {title}
        </Typography>
      </AccordionSummary>
      <AccordionDetails>
        {children}
      </AccordionDetails>
    </Accordion>
  );
}
