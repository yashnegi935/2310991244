import React from 'react';
import { Box, FormControl, InputLabel, Select, MenuItem } from '@mui/material';

const FilterBar = ({ filter, setFilter, limit, setLimit, showLimit = true }) => {
  return (
    <Box display="flex" gap={2} mb={3}>
      <FormControl size="small" sx={{ minWidth: 150 }}>
        <InputLabel>Type Filter</InputLabel>
        <Select
          value={filter}
          label="Type Filter"
          onChange={(e) => setFilter(e.target.value)}
        >
          <MenuItem value="All">All Types</MenuItem>
          <MenuItem value="Placement">Placement</MenuItem>
          <MenuItem value="Result">Result</MenuItem>
          <MenuItem value="Event">Event</MenuItem>
        </Select>
      </FormControl>

      {showLimit && (
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Limit (Top N)</InputLabel>
          <Select
            value={limit}
            label="Limit (Top N)"
            onChange={(e) => setLimit(e.target.value)}
          >
            <MenuItem value={10}>10</MenuItem>
            <MenuItem value={15}>15</MenuItem>
            <MenuItem value={20}>20</MenuItem>
          </Select>
        </FormControl>
      )}
    </Box>
  );
};

export default React.memo(FilterBar);
