import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import { Link as RouterLink } from 'react-router';
import { BrandMark } from '../../common/BrandMark';
import { NAV_LINKS } from '../landingContent';
import type { LandingVariantProps } from '../landingTypes';
import type { NavLink } from './LandingChrome';
import { primaryCta } from './landingStyles';

const FADE = '0.4s cubic-bezier(0.4, 0, 0.2, 1)';

/**
 * Header that floats over the page. At the top it is transparent with white text (it sits on the hero); once the page
 * has scrolled it eases into a white, rounded, shadowed pill with dark text. `isScrolled` comes from the container,
 * and every change is a timed CSS transition, so it is smooth however fast you scroll.
 */
export function FloatingHeader({
  isSignedIn,
  appPath,
  onBookDemo,
  isScrolled = false,
  links = NAV_LINKS,
}: LandingVariantProps & { links?: NavLink[] }) {
  const text = { color: isScrolled ? 'text.primary' : 'common.white', transition: `color ${FADE}` };
  const cta = {
    bgcolor: isScrolled ? 'primary.main' : 'secondary.main',
    borderRadius: 8,
    px: { xs: 1.25, sm: 3 },
    whiteSpace: 'nowrap',
    fontSize: { xs: 14, sm: 16 },
    transition: `background-color ${FADE}`,
  };
  return (
    <AppBar
      position="fixed"
      color="transparent"
      elevation={0}
      sx={{ bgcolor: 'transparent', backgroundImage: 'none', pointerEvents: 'none' }}
    >
      <Container maxWidth="lg" sx={{ pt: 1.5, px: { xs: 1, sm: 3 } }}>
        <Toolbar
          disableGutters
          sx={{
            pointerEvents: 'auto',
            minHeight: { xs: 60, md: 78 },
            gap: { xs: 1, sm: 2 },
            px: { xs: 1, sm: 2, md: 3 },
            borderRadius: 8,
            border: 1,
            borderColor: isScrolled ? 'divider' : 'transparent',
            bgcolor: isScrolled ? 'background.paper' : 'transparent',
            boxShadow: (t) => `0 10px 30px ${t.alpha(t.palette.primary.dark, isScrolled ? 0.14 : 0)}`,
            transition: `background-color ${FADE}, border-color ${FADE}, box-shadow ${FADE}`,
          }}
        >
          <Link
            component={RouterLink}
            to="/"
            underline="none"
            aria-label="Carbon Glint home"
            sx={{ '& svg': { width: { xs: 30, sm: 40 }, height: { xs: 30, sm: 40 } } }}
          >
            <BrandMark
              size={40}
              fontSize={26}
              textSx={{ ...text, whiteSpace: 'nowrap', fontSize: { xs: 16, sm: 26 } }}
              accentSx={{ color: isScrolled ? 'primary.main' : 'secondary.light', transition: `color ${FADE}` }}
            />
          </Link>
          <Stack
            component="nav"
            aria-label="Page sections"
            direction="row"
            spacing={0.5}
            sx={{ display: { xs: 'none', md: 'flex' }, flex: 1, justifyContent: 'center' }}
          >
            {links.map((l) => (
              <Button
                key={l.href}
                href={l.href}
                color="inherit"
                sx={{ ...text, fontWeight: 600, fontSize: { md: 16, lg: 17 }, px: { md: 1.5, lg: 2 } }}
              >
                {l.label}
              </Button>
            ))}
          </Stack>
          <Box sx={{ flex: { xs: 1, md: 0 } }} />
          <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
            <Button
              component={RouterLink}
              to="/docs"
              color="inherit"
              size="large"
              sx={{ ...text, fontWeight: 700, fontSize: { xs: 14, sm: 16 }, minWidth: 0, px: { xs: 0.75, sm: 2 } }}
            >
              Docs
            </Button>
            <Button {...primaryCta({ isSignedIn, appPath, onBookDemo })} variant="contained" size="large" sx={cta} />
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
