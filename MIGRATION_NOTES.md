# Database Migration Notes

## Required Database Changes

To fully enable the admin platform functionality, the following database migrations are required:

### 1. System Configuration Table
```sql
CREATE TABLE "system_configurations" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT,
    "is_public" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_configurations_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "system_configurations_key_key" ON "system_configurations"("key");
```

### 2. Audit Log Table
```sql
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "user_email" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entity_type" TEXT NOT NULL,
    "entity_id" TEXT,
    "old_values" JSONB,
    "new_values" JSONB,
    "details" JSONB,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
```

### 3. User Table Update
```sql
-- Add audit logs relation to users (this is handled by Prisma relationships)
-- No explicit SQL needed - just update the schema and migrate
```

## Migration Commands

Run these commands in order:

1. `pnpm db:push` - Push schema changes to database
2. Alternatively: `pnpm db:migrate` - Create and run proper migrations

## Error Handling

The admin platform has been implemented with error handling for missing tables:

- If `SystemConfiguration` table doesn't exist, the settings page will show a warning
- If `AuditLog` table doesn't exist, audit logging will be skipped silently
- All admin functions will work without these tables, but with reduced functionality

## Default Configurations

When the SystemConfiguration table is created, default values will be automatically populated including:

- Authentication settings (session timeout, OAuth)
- Email configuration 
- Assignment defaults
- Platform branding
- Security settings
- Feature toggles

## Testing

After migration:

1. Visit `/admin/settings` - should show configuration categories
2. Visit `/admin/users` - should show user management interface
3. Visit `/admin/competencies` - should show competency framework
4. Visit `/admin/analytics` - should show platform insights

All audit actions will be logged to the `audit_logs` table for administrator oversight.