# UI Components

Reusable UI components for Flow Analytics.

## Usage

```tsx
import { Button, Input, Modal, Badge } from '@/components/ui'
```

## Components

### Form Components

#### Input
```tsx
<Input
  label="Email"
  type="email"
  error={errors.email}
  leftIcon={<Mail className="w-4 h-4" />}
  hint="Enter your email address"
/>
```

#### Select
```tsx
<Select
  label="Category"
  options={[
    { value: 'fuel', label: 'Gorivo' },
    { value: 'shop', label: 'Shop' },
  ]}
  placeholder="Odaberi kategoriju"
/>
```

#### Button
```tsx
<Button variant="primary" size="md" loading={isLoading}>
  Sačuvaj
</Button>

// Variants: primary, secondary, outline, ghost, danger
// Sizes: sm, md, lg
```

### Feedback Components

#### Modal
```tsx
<Modal isOpen={isOpen} onClose={onClose} title="Edit User" size="md">
  <form>...</form>
  <ModalFooter>
    <Button variant="secondary" onClick={onClose}>Cancel</Button>
    <Button onClick={onSave}>Save</Button>
  </ModalFooter>
</Modal>
```

#### Toast (via useToast hook)
```tsx
import { useToast } from '@/components/Toast'

const { success, error, warning, info } = useToast()

success('Saved!', 'Changes have been saved.')
error('Error', 'Something went wrong.')
```

#### Alert
```tsx
<Alert variant="warning" title="Warning">
  This action cannot be undone.
</Alert>

// Variants: info, success, warning, error
```

#### Badge
```tsx
<Badge variant="success" dot>Active</Badge>

// Variants: default, success, warning, danger, info, outline
```

### Navigation Components

#### Breadcrumbs
```tsx
<Breadcrumbs showHome />
// Auto-generates from current pathname

// Or manual:
<Breadcrumbs items={[
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Products' },
]} />
```

#### Tabs
```tsx
<Tabs defaultValue="all">
  <TabList>
    <TabTrigger value="all">All</TabTrigger>
    <TabTrigger value="active">Active</TabTrigger>
  </TabList>
  <TabContent value="all">All items...</TabContent>
  <TabContent value="active">Active items...</TabContent>
</Tabs>
```

#### Stepper
```tsx
<Stepper
  steps={[
    { id: 'info', label: 'Info' },
    { id: 'details', label: 'Details' },
    { id: 'confirm', label: 'Confirm' },
  ]}
  currentStep={1}
  onStepClick={setStep}
/>
```

### Display Components

#### Card
```tsx
<Card hover padding="md">
  <CardHeader title="Sales" icon={<DollarSign />} />
  Content here...
  <CardFooter>Footer</CardFooter>
</Card>

// StatCard for metrics:
<StatCard
  title="Revenue"
  value="$45,230"
  icon={<DollarSign />}
  change={{ value: 12.5 }}
/>
```

#### Avatar
```tsx
<Avatar name="John Doe" size="md" />
<Avatar src="/avatar.jpg" size="lg" />

// AvatarGroup:
<AvatarGroup
  avatars={[{ name: 'John' }, { name: 'Jane' }]}
  max={3}
/>
```

#### Progress
```tsx
<Progress value={75} max={100} color="blue" showLabel />

// Circular:
<CircularProgress value={75} size={80} />
```

#### Tooltip
```tsx
<Tooltip content="Click to edit" position="top">
  <Button>Edit</Button>
</Tooltip>
```

### Dialog Components

#### ConfirmDialog
```tsx
<ConfirmDialog
  isOpen={isOpen}
  onClose={onClose}
  onConfirm={handleDelete}
  type="danger"
  title="Delete Item"
  message="Are you sure?"
/>

// Pre-built:
<DeleteConfirmDialog isOpen onClose onConfirm itemName="Product" />
<UnsavedChangesDialog isOpen onClose onConfirm />
```

#### EmptyState
```tsx
<EmptyState
  type="no-data"
  title="No products"
  description="Add your first product"
  action={{ label: 'Add Product', onClick: handleAdd }}
/>

// Pre-built:
<NoResults onClear={clearSearch} />
<NoData onCreate={handleCreate} />
<ErrorState onRetry={refetch} />
```

### Loading Components

```tsx
<Spinner size="md" />
<LoadingOverlay message="Loading..." />
<LoadingCard />
<Skeleton className="h-4 w-32" />
<SkeletonCard />
<SkeletonTable rows={5} />
```

## All Exports

```tsx
// Form
Input, Select, Checkbox, Textarea, Button

// Feedback
Modal, ModalFooter, Badge, StatusBadge, Alert, Banner

// Navigation
Breadcrumbs, PageHeader, Tabs, TabList, TabTrigger, TabContent, TabButtons
Stepper, StepIndicator, Dropdown, DropdownButton

// Display
Card, CardHeader, CardFooter, StatCard
Avatar, AvatarGroup, Progress, CircularProgress, Tooltip

// Dialogs
ConfirmDialog, DeleteConfirmDialog, UnsavedChangesDialog
EmptyState, NoResults, NoData, ErrorState

// Loading
Spinner, LoadingOverlay, LoadingCard
Skeleton, SkeletonCard, SkeletonTable, SkeletonStats
```
