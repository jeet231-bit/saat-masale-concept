// Motion, set up once. Only its small core ships with the pages that animate; the features load after them.
import { LazyMotion, MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

const basic = () => import('./motion-basic').then((m) => m.default);
const layout = () => import('./motion-layout').then((m) => m.default);

/** `moves` adds layout animation, for things that travel between containers. */
export function Calm({ children, moves = false }: { children: ReactNode; moves?: boolean }) {
  return (
    <LazyMotion features={moves ? layout : basic} strict>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
