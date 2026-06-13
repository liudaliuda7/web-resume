'use client';

import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography, List, ListItem, ListItemIcon, ListItemText } from '@mui/material';
import { Check, Security, Delete } from '@mui/icons-material';

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function GraphOptInDialog({ open, onClose, onConfirm }: Props) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Enable Career Insights</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Career Insights analyzes your resume data to build a personal knowledge graph.
          This enables skill network visualization, career path analysis, and peer comparison.
        </Typography>

        <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>What we do:</Typography>
        <List dense>
          <ListItem>
            <ListItemIcon><Check color="success" fontSize="small" /></ListItemIcon>
            <ListItemText primary="Extract skills, companies, positions, and education" secondary="Structural data only" />
          </ListItem>
          <ListItem>
            <ListItemIcon><Security color="primary" fontSize="small" /></ListItemIcon>
            <ListItemText primary="Keep your data private by default" secondary="Only you can see your graph" />
          </ListItem>
          <ListItem>
            <ListItemIcon><Delete color="error" fontSize="small" /></ListItemIcon>
            <ListItemText primary="Delete anytime" secondary="Opt out to remove all graph data instantly" />
          </ListItem>
        </List>

        <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
          Your name, email, phone, and free-text descriptions are never stored in the graph.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={onConfirm}>Enable Insights</Button>
      </DialogActions>
    </Dialog>
  );
}
