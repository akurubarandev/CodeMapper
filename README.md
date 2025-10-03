# CodeMapper

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18-blue)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-blue)](https://tailwindcss.com/)

A next-generation, privacy-first data visualization platform that transforms complex data structures into beautiful, interactive visualizations. Built for developers, analysts, and data enthusiasts who need powerful tools without compromising on privacy.

## Features

### Data Format Support
- **JSON** - Complete JSON parsing and validation
- **YAML** - YAML document processing and conversion
- **XML** - XML parsing with namespace support
- **CSV** - Comma-separated value processing
- **TOML** - TOML configuration file support
- **Protocol Buffers** - Protobuf schema visualization
- **Apache Avro** - Avro schema processing

### Visualization Types
- **Tree View** - Hierarchical data representation
- **Radial View** - Circular node arrangement
- **Force Directed** - Physics-based graph layout
- **Table View** - Tabular data display with virtual scrolling
- **Sankey Diagram** - Flow visualization for data relationships
- **3D Visualization** - Interactive three-dimensional graphs

### Advanced Tools
- **Code Generation** - TypeScript interfaces, Go structs, Rust Serde, JSON Schema
- **JWT Decoder** - JSON Web Token inspection and validation
- **JSONPath Queries** - Advanced JSON querying capabilities
- **jq Execution** - Simplified jq-like query processing
- **Data Randomization** - Generate mock data from schemas
- **Export Options** - PNG, JPEG, SVG, PDF export with professional layouts

### Performance & Privacy
- **Client-Side Processing** - All data processing happens locally
- **WebAssembly Integration** - High-performance data operations
- **Virtual Scrolling** - Handle large datasets efficiently
- **PWA Support** - Offline functionality and app installation
- **Multi-Language Support** - Internationalization for global users

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 3
- **State Management**: Zustand
- **Editor**: Monaco Editor
- **Visualization**: React Flow, Three.js
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **PDF Generation**: jsPDF
- **Internationalization**: next-i18next

## Quick Start

### Prerequisites

- Node.js 18 or higher
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/akurubarandev/CodeMapper.git
   cd codemapper
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── editor/            # Editor application
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout with i18n
│   └── page.tsx           # Landing page
├── components/            # React components
│   ├── Header.tsx         # Application header
│   ├── Sidebar.tsx        # Tools and format selection
│   ├── MonacoEditor.tsx   # Code editor integration
│   ├── SankeyDiagram.tsx  # Sankey visualization
│   ├── ThreeDVisualization.tsx # 3D graphs
│   ├── VirtualScroll.tsx  # Performance components
│   └── LanguageSelector.tsx # i18n support
├── hooks/                 # Custom React hooks
│   ├── useDataStore.ts    # Zustand state management
│   ├── useTheme.tsx       # Theme management
│   └── useI18n.tsx        # Internationalization
├── utils/                 # Utility functions
│   ├── enhancedFormatConverter.ts # Format conversion
│   ├── pdfExportUtils.ts  # PDF generation
│   └── webAssemblyUtils.ts # Performance utilities
└── types/                 # TypeScript definitions
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript compiler

## Design System

### Color Palette
- **Primary**: Blue-600 (#2563EB)
- **Secondary**: Gray-900 (#111827)
- **Accent**: Various solid colors for features
- **Background**: White (#FFFFFF) / Gray-50 (#F9FAFB)

### Typography
- **Headings**: Inter Bold, 700 weight
- **Body**: Inter Regular, 400 weight
- **Monospace**: Fira Code for code blocks
- **Line Height**: 1.5 for body, 1.3 for headings

### UI Components
- **Border Radius**: 6px-12px
- **Shadows**: Subtle elevation
- **Focus States**: 2px solid primary color
- **Transitions**: 200ms ease-in-out

## Contributing

We welcome contributions from the community! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Make your changes**: Follow our coding standards
4. **Add tests**: Ensure your changes are tested
5. **Submit a pull request**: Describe your changes clearly

### Development Guidelines

- Follow TypeScript best practices
- Use Tailwind CSS for styling
- Write meaningful commit messages
- Add JSDoc comments for complex functions
- Ensure responsive design for all components

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Privacy Policy

CodeMapper is designed with privacy as a core principle:

- **No Data Collection**: All processing happens client-side
- **No External Requests**: Data never leaves your device
- **Open Source**: Full transparency in code and operations
- **Local Storage Only**: Preferences stored locally

## Author

**Kurubaran Anandhan** - Full Stack Developer

- GitHub: [@akurubarandev](https://github.com/akurubarandev)
- Project: [CodeMapper](https://github.com/akurubarandev/CodeMapper)

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Visualization powered by [React Flow](https://reactflow.dev/)
- Icons by [Lucide](https://lucide.dev/)
- Styling with [Tailwind CSS](https://tailwindcss.com/)

---

**Made with ❤️ for the developer community**