import type { SVGProps } from 'react';

export const Icons = {
  logo: (props: SVGProps<SVGSVGElement>) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M16.5 13.5L18 12l-6-6-3.5 3.5" />
      <path d="M12 12l-6 6" />
      <path d="M10 21l-3-3" />
      <path d="M7.5 16.5L9 18" />
      <path d="M13.5 7.5L15 9" />
      <path d="M3 3l2.5 2.5" />
      <path d="M18 18l2.5 2.5" />
    </svg>
  ),
};
