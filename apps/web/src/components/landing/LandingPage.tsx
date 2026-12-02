import { BookDemoDialog, type BookDemoDialogProps } from './BookDemoDialog';
import type { LandingVariantProps } from './landingTypes';
import { NatureLanding } from './variants/NatureLanding';

export interface LandingPageProps extends LandingVariantProps {
  demoDialog?: BookDemoDialogProps;
}

export function LandingPage({ demoDialog, ...props }: LandingPageProps) {
  return (
    <>
      <NatureLanding {...props} />
      {demoDialog && <BookDemoDialog {...demoDialog} />}
    </>
  );
}
