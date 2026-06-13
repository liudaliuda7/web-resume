'use client';

import { Box, Typography, Switch, FormControlLabel, Alert } from '@mui/material';
import { useInsightsStore } from '@/store/useInsightsStore';

export function ContributeToggle() {
  const { status, contributePublic, withdrawPublic } = useInsightsStore();

  if (!status?.optedIn) return null;

  return (
    <Box>
      <FormControlLabel
        control={
          <Switch
            checked={status.publicContributed}
            onChange={(e) => e.target.checked ? contributePublic() : withdrawPublic()}
          />
        }
        label="Contribute anonymized data to community graph"
      />
      {status.publicContributed && (
        <Alert severity="success" sx={{ mt: 1 }}>
          Your anonymized career data is helping others discover skill trends and career paths.
          No personal information is shared.
        </Alert>
      )}
      {!status.publicContributed && (
        <Typography variant="caption" color="text.secondary">
          Share your skills and career structure (anonymized) to help build industry-wide insights.
          You can withdraw anytime.
        </Typography>
      )}
    </Box>
  );
}
