import type { Theme } from '@mui/material/styles';
import { Link as RouterLink } from 'react-router';
import type { LandingVariantProps } from '../landingTypes';

/** Translucent brand green that follows the active color scheme. */
export const tint = (opacity: number) => (t: Theme) => t.alpha((t.vars ?? t).palette.primary.main, opacity);
export const tintSecondary = (opacity: number) => (t: Theme) => t.alpha((t.vars ?? t).palette.secondary.main, opacity);

/** Signed-in visitors open the app; everyone else books a demo. */
export const primaryCta = ({ isSignedIn, appPath, onBookDemo }: LandingVariantProps) =>
  isSignedIn
    ? ({ component: RouterLink, to: appPath, children: 'Open workspace' } as const)
    : ({ onClick: onBookDemo, children: 'Book a demo' } as const);
