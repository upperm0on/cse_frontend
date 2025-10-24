# Orgness - Organizational Management Frontend

A modern React frontend for managing organizational structures, nodes, and tasks with full CRUD operations.

## 🎨 Theme System

The application features a comprehensive theme system with multiple color schemes:

### Light Themes
- **Light**: Clean white theme with subtle grays
- **Brown**: Warm brown theme with earth tones
- **Yellow**: Bright yellow theme with golden accents

### Dark Themes
- **Dark**: Standard dark theme
- **Dark Brown**: Dark brown theme with warm undertones
- **Dark Yellow**: Dark yellow theme with golden highlights

## 🚀 Features

### Core Functionality
- **Container Management**: Create, read, update, delete organizational containers
- **Node Management**: Manage organizational nodes and roles
- **Task Management**: Full task lifecycle management with completion tracking
- **Dashboard**: Overview with statistics and quick actions

### UI Components
- **Reusable Components**: Button, Modal, Table, Form, Card, Badge
- **Responsive Design**: Mobile-first approach with responsive layouts
- **Theme Switching**: Real-time theme switching with persistence
- **Loading States**: Comprehensive loading and error states

### CRUD Operations
- **Create**: Add new containers, nodes, and tasks
- **Read**: List and view all entities with filtering and search
- **Update**: Edit existing entities with validation
- **Delete**: Remove entities with confirmation dialogs

## 🛠️ Technology Stack

- **React 19**: Latest React with hooks
- **React Router**: Client-side routing
- **Axios**: HTTP client for API communication
- **Lucide React**: Modern icon library
- **CSS Custom Properties**: Dynamic theming system

## 📁 Project Structure

```
src/
├── components/
│   ├── containers/          # Container CRUD components
│   ├── nodes/              # Node CRUD components
│   ├── tasks/              # Task CRUD components
│   ├── layout/             # Layout components
│   └── ui/                 # Reusable UI components
├── contexts/                # React contexts (Theme)
├── services/                # API service layer
├── styles/                  # CSS theme and component styles
└── App.jsx                  # Main application component
```

## 🎯 Key Components

### Container Management
- **ContainerList**: Main container management interface
- **ContainerForm**: Create/edit container modal
- **Features**: Type filtering, parent office selection, search

### Node Management
- **NodeList**: Node management with role-based filtering
- **NodeForm**: Create/edit node modal
- **Features**: Container assignment, user association, role management

### Task Management
- **TaskList**: Task management with completion tracking
- **TaskForm**: Create/edit task modal
- **Features**: Node assignment, completion status, filtering

### Dashboard
- **Statistics**: Real-time stats for containers, nodes, and tasks
- **Quick Actions**: Direct links to management interfaces
- **Activity Overview**: Recent activity and completion rates

## 🎨 Theme System Details

### Color Schemes
Each theme includes:
- Primary colors for main UI elements
- Secondary colors for accents
- Text colors with proper contrast
- Border and shadow colors
- Hover states and transitions

### Theme Switching
- **Real-time**: Instant theme switching without page reload
- **Persistence**: Themes are saved to localStorage
- **Dark Mode Toggle**: Quick switch between light/dark variants
- **Smooth Transitions**: CSS transitions for theme changes

## 🔧 API Integration

### Service Layer
- **Generic CRUD**: Reusable CRUD operations for all models
- **Error Handling**: Comprehensive error handling with user feedback
- **Loading States**: Loading indicators for all operations
- **Request/Response Interceptors**: Automatic token handling

### Endpoints
- **Containers**: `/containers/api/containers/`
- **Nodes**: `/nodes/api/nodes/`
- **Tasks**: `/tasks/api/tasks/`

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Django backend running on localhost:8000

### Installation
```bash
cd orgness
npm install
```

### Development
```bash
npm run dev
```

### Build
```bash
npm run build
```

## 📱 Responsive Design

The application is fully responsive with:
- **Mobile-first**: Optimized for mobile devices
- **Tablet Support**: Enhanced layouts for tablet screens
- **Desktop**: Full-featured desktop experience
- **Flexible Grid**: CSS Grid and Flexbox layouts

## 🎯 User Experience

### Navigation
- **Intuitive**: Clear navigation with active states
- **Breadcrumbs**: Visual hierarchy and navigation context
- **Quick Actions**: Fast access to common operations

### Forms
- **Validation**: Real-time form validation with error messages
- **User Feedback**: Clear success and error states
- **Accessibility**: Proper labels and keyboard navigation

### Data Management
- **Filtering**: Advanced filtering options for all lists
- **Search**: Global search across all entities
- **Sorting**: Sortable columns in data tables
- **Pagination**: Efficient data loading and navigation

## 🔒 Security Features

- **Authentication**: Token-based authentication
- **Authorization**: Role-based access control
- **Input Validation**: Client and server-side validation
- **XSS Protection**: Sanitized user inputs

## 🎨 Customization

### Adding New Themes
1. Add theme variables to `themes.css`
2. Create theme class with CSS custom properties
3. Add theme option to navigation component

### Extending Components
- All components are modular and reusable
- Props-based customization
- CSS class overrides supported
- Theme-aware styling

## 📊 Performance

- **Lazy Loading**: Components loaded on demand
- **Optimized Images**: Efficient image handling
- **Minimal Bundle**: Tree-shaking for smaller bundles
- **Caching**: API response caching where appropriate

## 🧪 Testing

The application is built with testability in mind:
- **Component Isolation**: Each component is independently testable
- **Mock Services**: API services can be easily mocked
- **Props Testing**: All components accept testable props
- **Theme Testing**: Theme switching is testable

## 🚀 Deployment

### Build Process
```bash
npm run build
```

### Environment Variables
- `REACT_APP_API_URL`: Backend API URL (default: http://localhost:8000)

### Production Considerations
- **CDN**: Static assets can be served from CDN
- **Caching**: Proper cache headers for static assets
- **Compression**: Gzip compression for better performance

## 🤝 Contributing

### Code Style
- **ESLint**: Configured for React best practices
- **Prettier**: Code formatting (if configured)
- **Component Structure**: Consistent component organization

### Development Workflow
1. Create feature branch
2. Implement changes
3. Test thoroughly
4. Submit pull request

## 📝 License

This project is part of the organizational management system and follows the same licensing terms as the main project.

---

**Orgness** - Modern organizational management with beautiful themes and powerful CRUD operations.