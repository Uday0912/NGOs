# CSS Architecture

This project uses a modular CSS approach with separate CSS files for better organization and maintainability.

## File Structure

```
styles/
├── common.css      # Common reusable styles (buttons, cards, badges, etc.)
├── auth.css        # Authentication pages styles
├── navbar.css      # Navigation bar styles
├── dashboard.css   # Dashboard pages styles
├── campaigns.css   # Campaign listing and card styles
├── modal.css       # Modal dialog styles
└── tracking.css    # Donation tracking page styles
```

## Usage

All CSS files are imported in `index.css` using `@import` statements. The CSS files use Tailwind's `@apply` directive to create reusable utility classes while maintaining the Tailwind utility-first approach.

## Key Classes

### Common Classes (`common.css`)
- `.page-container` - Main page wrapper
- `.page-title` - Page heading
- `.card`, `.card-header`, `.card-title` - Card components
- `.btn`, `.btn-primary`, `.btn-secondary` - Button styles
- `.input`, `.label` - Form elements
- `.badge`, `.badge-success`, `.badge-warning`, etc. - Status badges
- `.stat-card`, `.stat-icon`, `.stat-value` - Statistics display
- `.loading-spinner`, `.spinner` - Loading indicators

### Authentication (`auth.css`)
- `.auth-container` - Auth page wrapper
- `.auth-box`, `.auth-box-wide` - Auth form container
- `.auth-form`, `.auth-input`, `.auth-submit-btn` - Form elements

### Dashboard (`dashboard.css`)
- `.dashboard-stats` - Statistics grid
- `.dashboard-content` - Main content grid
- `.dashboard-section` - Section container
- `.dashboard-table` - Table styles

### Campaigns (`campaigns.css`)
- `.campaigns-grid` - Campaign listing grid
- `.campaign-card` - Individual campaign card
- `.campaign-progress` - Progress bar styles

### Modal (`modal.css`)
- `.modal-overlay` - Modal backdrop
- `.modal` - Modal container
- `.modal-header`, `.modal-body`, `.modal-footer` - Modal sections

## Benefits

1. **Better Organization**: Styles are grouped by functionality
2. **Easy to Find**: Locate styles for specific components quickly
3. **Maintainability**: Update styles in one place
4. **Reusability**: Common classes can be used across components
5. **Tailwind Integration**: Uses Tailwind's utility classes via `@apply`

## Adding New Styles

When adding new styles:
1. Check if a similar style exists in `common.css`
2. If component-specific, add to the appropriate CSS file
3. Use Tailwind's `@apply` directive for consistency
4. Follow naming conventions (kebab-case for classes)

