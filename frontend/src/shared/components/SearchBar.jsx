import React from 'react';
import { TextField, InputAdornment } from '@mui/material';
import { SearchOutlined } from '@mui/icons-material';

const SearchBar = ({ value, onChange, placeholder = 'Search...', sx }) => (
  <TextField
    value={value}
    onChange={e => onChange(e.target.value)}
    placeholder={placeholder}
    size="small"
    sx={{ ...sx }}
    InputProps={{
      startAdornment: (
        <InputAdornment position="start">
          <SearchOutlined fontSize="small" sx={{ color: 'text.secondary' }} />
        </InputAdornment>
      ),
      sx: { borderRadius: 2 },
    }}
  />
);

export default SearchBar;
