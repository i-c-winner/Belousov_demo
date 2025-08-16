'use client';
import { Box } from '@mui/system';
import { usePathname } from 'next/navigation';
import './header.scss';
import { Typography } from '@mui/material';

function Header() {
  const pathName = usePathname();
  const dashboardName = () => {
    if (pathName.includes('COMPLEX_DATA')) {
      return 'OEE';
    } else if (pathName.includes('PRODUCTIVITY_DATA')) {
      return 'Продуктивность';
    } else if (pathName.includes('LABOR_DATA')) {
      return 'Трудоемкость';
    }
    return '';
  };
  return (
    <Box
      className="header"
      sx={{
        bgcolor: (theme) => theme.palette.primary.main,
      }}
    >
      <Typography color="white" variant="h4">
        {dashboardName()}
      </Typography>
      <Box className="logo"></Box>
    </Box>
  );
}

export { Header };
