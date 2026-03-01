import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, LinearProgress, Chip, Divider,
  Stepper, Step, StepLabel, Collapse, IconButton,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import StatusBadge from '../../shared/components/StatusBadge';
import { activeProjects } from '../../data/developer.mock';
import { formatCurrency } from '../../utils/formatCurrency';

const ProjectCard = ({ project }) => {
  const [open, setOpen] = useState(true);
  const completedMilestones = project.milestones.filter(m => m.status === 'completed').length;

  return (
    <Card sx={{ mb: 2.5 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
          <Box>
            <Typography variant="h6" fontWeight={700}>{project.title}</Typography>
            <Typography variant="body2" color="text.secondary">Client: {typeof project.client === 'object' ? project.client.name : project.client} • Deadline: {project.deadline}</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <StatusBadge status={project.status} />
            <IconButton size="small" onClick={() => setOpen(o => !o)}>
              {open ? <ExpandLessIcon /> : <ExpandMoreIcon />}
            </IconButton>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
          <LinearProgress variant="determinate" value={project.progress}
            sx={{ flex: 1, height: 8, borderRadius: 4, '& .MuiLinearProgress-bar': { bgcolor: project.progress >= 80 ? 'success.main' : project.progress >= 50 ? 'primary.main' : 'warning.main' } }} />
          <Typography fontWeight={700} variant="body2">{project.progress}%</Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 3, mb: 2 }}>
          <Box><Typography variant="caption" color="text.secondary">Budget</Typography><Typography fontWeight={700}>{formatCurrency(project.budget)}</Typography></Box>
          <Box><Typography variant="caption" color="text.secondary">Milestones</Typography><Typography fontWeight={700}>{completedMilestones}/{project.milestones.length} done</Typography></Box>
          <Box><Typography variant="caption" color="text.secondary">Payment</Typography><Typography fontWeight={700} color="success.main">{project.paymentStatus || 'Up to Date'}</Typography></Box>
        </Box>

        <Collapse in={open}>
          <Divider sx={{ mb: 2 }} />
          <Typography variant="subtitle2" fontWeight={700} mb={1.5}>Milestones</Typography>
          <Stepper orientation="vertical" nonLinear>
            {project.milestones.map((m, i) => (
              <Step key={m.id || i} completed={m.status === 'completed'} active={m.status === 'in-progress'}>
                <StepLabel>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" fontWeight={600}>{m.title}</Typography>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                      <Chip label={formatCurrency(m.amount)} size="small" color="success" variant="outlined" />
                      <StatusBadge status={m.status} />
                    </Box>
                  </Box>
                  {m.due && <Typography variant="caption" color="text.secondary">Due: {m.due}</Typography>}
                  {m.description && <Typography variant="caption" color="text.secondary">{m.description}</Typography>}
                </StepLabel>
              </Step>
            ))}
          </Stepper>
        </Collapse>
      </CardContent>
    </Card>
  );
};

const ActiveProjects = () => (
  <Box>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
      <Chip label={`${activeProjects.length} active`} color="success" variant="outlined" />
    </Box>
    {activeProjects.map(p => <ProjectCard key={p.id} project={p} />)}
  </Box>
);

export default ActiveProjects;
