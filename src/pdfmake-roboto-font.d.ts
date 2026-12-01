declare module 'pdfmake/build/fonts/Roboto' {
  import type { TFontDictionary } from 'pdfmake/interfaces';

  const fontContainer: {
    vfs: Record<string, string>;
    fonts: TFontDictionary;
  };

  export default fontContainer;
}