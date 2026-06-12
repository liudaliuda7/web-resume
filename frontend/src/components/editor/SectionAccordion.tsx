'use client';

import { Accordion, AccordionSummary, AccordionDetails, Typography, Box } from '@mui/material';
import { ExpandMore } from '@mui/icons-material';

interface SectionAccordionProps {
  title: string;
  titleContent?: React.ReactNode;
  defaultExpanded?: boolean;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function SectionAccordion({ title, titleContent, defaultExpanded = false, actions, children }: SectionAccordionProps) {
  return (
    <Accordion defaultExpanded={defaultExpanded} className="mb-3">
      <AccordionSummary expandIcon={<ExpandMore />}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', pr: 1 }}>
          {titleContent || (
            <Typography variant="subtitle1" className="font-semibold">
              {title}
            </Typography>
          )}
          {actions && <Box onClick={(e) => e.stopPropagation()}>{actions}</Box>}
        </Box>
      </AccordionSummary>
      <AccordionDetails>
        {children}
      </AccordionDetails>
    </Accordion>
  );
}
