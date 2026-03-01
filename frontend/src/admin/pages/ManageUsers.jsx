import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, Avatar,
  InputAdornment, Select, MenuItem, FormControl, InputLabel, Grid,
  Table, TableBody, TableCell, TableHead, TableRow, TableContainer,
  Chip, IconButton, Tooltip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import BlockIcon from '@mui/icons-material/Block';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import VisibilityIcon from '@mui/icons-material/Visibility';
import StatusBadge from '../../shared/components/StatusBadge';
import { allUsers } from '../../data/admin.mock';
import { formatDate } from '../../utils/formatDate';

const ManageUsers = () => {
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('All');
  const [users, setUsers] = useState(allUsers);

  const roles = ['All', 'client', 'developer', 'admin'];
  const filtered = users.filter(u =>
    (role === 'All' || u.role === role) &&
    (u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
  );

  const toggleStatus = (id) => setUsers(us => us.map(u => u.id === id ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' } : u));

  return (
    <Box>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={7}>
              <TextField fullWidth placeholder="Search by name or email…" value={search} onChange={e => setSearch(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }} />
            </Grid>
            <Grid item xs={12} md={5}>
              <FormControl fullWidth>
                <InputLabel>Role</InputLabel>
                <Select value={role} label="Role" onChange={e => setRole(e.target.value)}>
                  {roles.map(r => <MenuItem key={r} value={r}>{r === 'All' ? 'All Roles' : r.charAt(0).toUpperCase() + r.slice(1) + 's'}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {['User', 'Role', 'Joined', 'Status', 'Actions'].map(h => (
                  <TableCell key={h} sx={{ fontWeight: 700 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map(u => (
                <TableRow key={u.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar src={u.avatar} sx={{ width: 36, height: 36 }}>{u.name[0]}</Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>{u.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{u.email}</Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell><Chip label={u.role} size="small" color={u.role === 'admin' ? 'warning' : u.role === 'developer' ? 'success' : 'primary'} /></TableCell>
                  <TableCell><Typography variant="body2">{formatDate(u.joinedDate)}</Typography></TableCell>
                  <TableCell><StatusBadge status={u.status} /></TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <Tooltip title="View Profile"><IconButton size="small"><VisibilityIcon fontSize="small" /></IconButton></Tooltip>
                      <Tooltip title={u.status === 'active' ? 'Suspend User' : 'Activate User'}>
                        <IconButton size="small" color={u.status === 'active' ? 'error' : 'success'} onClick={() => toggleStatus(u.id)}>
                          {u.status === 'active' ? <BlockIcon fontSize="small" /> : <CheckCircleIcon fontSize="small" />}
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="caption" color="text.secondary">{filtered.length} users shown</Typography>
        </Box>
      </Card>
    </Box>
  );
};

export default ManageUsers;
