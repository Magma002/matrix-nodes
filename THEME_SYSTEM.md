# Dynamic Theme System

This project now includes a dynamic theme system similar to DezerHost, allowing users to change the color scheme of the entire application in real-time.

## Features

- **8 Pre-defined Themes**: Blue, Purple, Green, Orange, Red, Yellow, Pink, and Teal
- **Real-time Theme Switching**: Changes apply instantly without page reload
- **Persistent Theme Selection**: User's theme choice is saved in localStorage
- **Dynamic Color Application**: All UI elements adapt to the selected theme
- **CSS Custom Properties**: Efficient theme switching using CSS variables

## Available Themes

1. **Blue** (Default) - `#3b82f6`
2. **Purple** - `#8b5cf6`
3. **Green** - `#10b981`
4. **Orange** - `#f97316`
5. **Red** - `#ef4444`
6. **Yellow** - `#eab308`
7. **Pink** - `#ec4899`
8. **Teal** - `#14b8a6`

## How to Use

### Theme Selector Component

The theme selector is located in the top navigation bar. Click on the colored circle to open the theme selection panel.

### Accessing Theme in Components

```tsx
import { useTheme } from '@/contexts/ThemeContext';

function MyComponent() {
  const { currentTheme, setTheme, themes } = useTheme();
  
  return (
    <div style={{ color: currentTheme.primary }}>
      Current theme: {currentTheme.name}
    </div>
  );
}
```

### Theme Properties

Each theme object contains:
- `name`: Theme display name
- `primary`: Primary color hex code
- `secondary`: Secondary color hex code  
- `accent`: Accent color hex code
- `gradient`: Tailwind gradient class
- `glow`: RGBA color for glow effects

## Implementation Details

### Context Provider

The `ThemeProvider` wraps the entire application and provides theme state management:

```tsx
// In layout.tsx
<ThemeProvider>
  <ToastProvider>
    {children}
  </ToastProvider>
</ThemeProvider>
```

### CSS Custom Properties

The system uses CSS custom properties for efficient theme switching:

```css
:root {
  --theme-primary: #3b82f6;
  --theme-secondary: #1d4ed8;
  --theme-accent: #60a5fa;
  --theme-glow: rgba(59, 130, 246, 0.5);
}
```

### Dynamic Styling

Components can use theme colors in multiple ways:

1. **Inline Styles**:
```tsx
<div style={{ backgroundColor: currentTheme.primary }}>
```

2. **CSS Classes with Custom Properties**:
```css
.theme-primary {
  color: var(--theme-primary);
}
```

3. **Tailwind with Dynamic Classes**:
```tsx
<div className={`bg-gradient-to-r ${currentTheme.gradient}`}>
```

## Components Updated

The following components have been updated to support dynamic theming:

- **Home Page Header**: Main heading, buttons, and service cards
- **Navigation**: Theme selector component
- **Service Carousel**: Active service highlighting
- **Infrastructure Stats**: Cards and indicators
- **Trust Indicators**: Status dots and borders

## File Structure

```
src/
├── contexts/
│   └── ThemeContext.tsx          # Theme context and provider
├── components/
│   └── ui/
│       └── ThemeSelector.tsx     # Theme selection component
├── app/
│   ├── layout.tsx               # ThemeProvider wrapper
│   ├── page.tsx                 # Updated home page with dynamic themes
│   └── globals.css              # CSS custom properties and utilities
└── types/
    └── index.ts                 # Theme-related type definitions
```

## Browser Support

The theme system uses modern CSS features:
- CSS Custom Properties (CSS Variables)
- localStorage API
- Modern JavaScript (ES6+)

Supported browsers:
- Chrome 49+
- Firefox 31+
- Safari 9.1+
- Edge 16+

## Performance

The theme system is optimized for performance:
- CSS custom properties enable instant theme switching
- No CSS-in-JS runtime overhead
- Minimal re-renders using React Context
- Efficient localStorage caching

## Future Enhancements

Potential improvements for the theme system:
- Custom theme creation
- Dark/light mode variants
- Theme scheduling (time-based)
- More granular color customization
- Theme import/export functionality