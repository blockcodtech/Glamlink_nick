'use client';

import { useEffect } from 'react';

export default function MagazineEditorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    // Add overflow-auto to the main tag specifically for the magazine editor
    const mainElement = document.querySelector('main');
    if (mainElement) {
      mainElement.classList.add('overflow-auto');
      
      // Cleanup: remove the class when component unmounts
      return () => {
        mainElement.classList.remove('overflow-auto');
      };
    }
  }, []);

  return <>{children}</>;
}