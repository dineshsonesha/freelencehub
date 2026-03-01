import React from 'react';
import {
  Box, Card, Typography, Chip,
  Table, TableBody, TableCell, TableHead, TableRow, TableContainer,
} from '@mui/material';
import StatusBadge from '../../shared/components/StatusBadge';
import { monitoredProjects } from '../../data/admin.mock';

// Flatten all milestones from monitored projects
const allTasks = monitoredProjects.flatMap(p =>
  (p.milestones || []).map(m => ({
    ...m,
    projectTitle: p.title,
    developer: p.developer,
    client: p.client,
  }))
);

const MonitorTasks = () => (
  <Box>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
      <Chip label={`${allTasks.length} total tasks`} variant="outlined" />
    </Box>
    <Card>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {['Task', 'Project', 'Developer', 'Due Date', 'Status'].map(h => (
                <TableCell key={h} sx={{ fontWeight: 700 }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {allTasks.length > 0 ? allTasks.map((t, i) => (
              <TableRow key={`${t.id}-${i}`} hover>
                <TableCell><Typography variant="body2" fontWeight={600}>{t.title}</Typography></TableCell>
                <TableCell><Typography variant="body2">{t.projectTitle}</Typography></TableCell>
                <TableCell><Typography variant="body2">{t.developer}</Typography></TableCell>
                <TableCell><Typography variant="body2">{t.due || '—'}</Typography></TableCell>
                <TableCell><StatusBadge status={t.status} /></TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={5} sx={{ textAlign: 'center', py: 4 }}>
                  <Typography color="text.secondary">No milestone data available. Tasks are listed from monitored projects.</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  </Box>
);

export default MonitorTasks;
