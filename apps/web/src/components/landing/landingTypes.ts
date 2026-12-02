/** What the landing page receives. */
export interface LandingVariantProps {
  isSignedIn: boolean;
  appPath: string;
  /** Opens the "Book a demo" form (signed-out visitors). */
  onBookDemo?: () => void;
  /** True once the page has scrolled a little (set by the container; used by the floating header). */
  isScrolled?: boolean;
}
