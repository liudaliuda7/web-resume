'use client';

import { useEffect, useState } from 'react';
import { Box, Container, Tab, Tabs, Typography, Button, TextField, Stack, Switch, FormControlLabel, Alert } from '@mui/material';
import { Insights, Hub, Route, Psychology, People, Sync } from '@mui/icons-material';
import { useInsightsStore } from '@/store/useInsightsStore';
import { SkillNetworkGraph } from '@/components/insights/SkillNetworkGraph';
import { SkillGapPanel } from '@/components/insights/SkillGapPanel';
import { PeerComparisonPanel } from '@/components/insights/PeerComparisonPanel';
import { CareerPathView } from '@/components/insights/CareerPathView';
import { GraphOptInDialog } from '@/components/insights/GraphOptInDialog';
import { AuthGuard } from '@/components/layout/AuthGuard';

function InsightsContent() {
  const {
    status, statusLoading,
    skillNetwork, skillNetworkLoading,
    careerPath, careerPathLoading,
    transitions, transitionsLoading,
    skillGaps, skillGapsLoading,
    peerComparison, peerComparisonLoading,
    fetchStatus, optIn, triggerSync,
    fetchSkillNetwork, fetchCareerPath, fetchTransitions,
    fetchSkillGaps, fetchPeerComparison,
    contributePublic, withdrawPublic,
  } = useInsightsStore();

  const [tab, setTab] = useState(0);
  const [optInDialogOpen, setOptInDialogOpen] = useState(false);
  const [fromPos, setFromPos] = useState('');
  const [toPos, setToPos] = useState('');
  const [targetPos, setTargetPos] = useState('');

  useEffect(() => {
    fetchStatus();
  }, []);

  useEffect(() => {
    if (status?.optedIn) {
      fetchSkillNetwork();
      fetchPeerComparison();
    }
  }, [status?.optedIn]);

  const handleOptIn = async () => {
    await optIn();
    setOptInDialogOpen(false);
    fetchStatus();
  };

  if (statusLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <Typography>Loading...</Typography>
      </Box>
    );
  }

  if (!status?.optedIn) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 8 }}>
        <Insights sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
        <Typography variant="h5" gutterBottom>Career Insights</Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', textAlign: 'center', maxWidth: 400, mb: 3 }}>
          Unlock skill network visualization, career path analysis, skill gap recommendations,
          and peer comparison by enabling Career Insights.
        </Typography>
        <Button variant="contained" size="large" onClick={() => setOptInDialogOpen(true)}>
          Get Started
        </Button>
        <GraphOptInDialog
          open={optInDialogOpen}
          onClose={() => setOptInDialogOpen(false)}
          onConfirm={handleOptIn}
        />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5">Career Insights</Typography>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <FormControlLabel
            control={
              <Switch
                checked={status.publicContributed}
                onChange={(e) => e.target.checked ? contributePublic() : withdrawPublic()}
                size="small"
              />
            }
            label={<Typography variant="caption">Contribute to community</Typography>}
          />
          <Button
            size="small"
            startIcon={<Sync />}
            onClick={triggerSync}
            disabled={status.syncStatus === 'syncing'}
          >
            Sync
          </Button>
        </Stack>
      </Box>

      {status.syncStatus === 'syncing' && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Graph is syncing... Results will update shortly.
        </Alert>
      )}

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab icon={<Hub />} label="Skill Network" iconPosition="start" />
        <Tab icon={<Route />} label="Career Path" iconPosition="start" />
        <Tab icon={<Psychology />} label="Skill Gaps" iconPosition="start" />
        <Tab icon={<People />} label="Peer Comparison" iconPosition="start" />
      </Tabs>

      {tab === 0 && (
        <SkillNetworkGraph data={skillNetwork} loading={skillNetworkLoading} />
      )}

      {tab === 1 && (
        <Box>
          <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
            <TextField
              size="small"
              label="From position"
              value={fromPos}
              onChange={(e) => setFromPos(e.target.value)}
              placeholder="e.g. junior developer"
            />
            <TextField
              size="small"
              label="To position"
              value={toPos}
              onChange={(e) => setToPos(e.target.value)}
              placeholder="e.g. tech lead"
            />
            <Button
              variant="outlined"
              onClick={() => {
                if (fromPos && toPos) fetchCareerPath(fromPos, toPos);
                if (fromPos) fetchTransitions(fromPos);
              }}
              disabled={!fromPos}
            >
              Analyze
            </Button>
          </Stack>
          <CareerPathView
            pathData={careerPath}
            transitions={transitions}
            pathLoading={careerPathLoading}
            transitionsLoading={transitionsLoading}
          />
        </Box>
      )}

      {tab === 2 && (
        <Box>
          <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
            <TextField
              size="small"
              label="Target position"
              value={targetPos}
              onChange={(e) => setTargetPos(e.target.value)}
              placeholder="e.g. senior engineer"
            />
            <Button
              variant="outlined"
              onClick={() => { if (targetPos) fetchSkillGaps(targetPos); }}
              disabled={!targetPos}
            >
              Find Gaps
            </Button>
          </Stack>
          <SkillGapPanel data={skillGaps} loading={skillGapsLoading} />
        </Box>
      )}

      {tab === 3 && (
        <PeerComparisonPanel data={peerComparison} loading={peerComparisonLoading} />
      )}
    </Box>
  );
}

export default function InsightsPage() {
  return (
    <AuthGuard>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <InsightsContent />
      </Container>
    </AuthGuard>
  );
}
