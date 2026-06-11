import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import { InputAdornment, TextField } from '@mui/material';

type Props = { searchValue: string; onSearchChange: (value: string) => void };

export function FilterBar({ searchValue, onSearchChange }: Props) {
  return (
    <TextField
      size="small"
      fullWidth
      placeholder="Search..."
      value={searchValue}
      onChange={(event) => onSearchChange(event.target.value)}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchOutlinedIcon fontSize="small" />
            </InputAdornment>
          ),
        },
      }}
    />
  );
}
