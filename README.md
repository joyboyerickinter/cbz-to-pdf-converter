# PanelFlow — CBZ to PDF Converter

A browser-based CBZ-to-PDF converter. Comic archives are processed locally; files are never uploaded to a server.

## Features
- Drag-and-drop `.cbz` upload
- JPG, JPEG and PNG page extraction
- Natural filename sorting (`page2` before `page10`)
- PDF generation preserving original image dimensions
- Conversion progress and clear error states
- Responsive dark navy / blue interface
- No database, API key, or backend required

## Local development
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Production build
```bash
npm run build
npm start
```

## Deploy
Import this GitHub repository into Vercel and keep the default Next.js settings. No environment variables are required.

Archives up to 500 MB and 1,000 images are supported. Large archives require sufficient browser memory.
