# Supabase Setup Instructions

## 1. Run Database Migrations

Run these SQL migrations in your Supabase SQL Editor:

1. `supabase/migrations/001_initial_schema.sql` - Initial schema (if not already run)
2. `supabase/migrations/002_add_last_seen.sql` - Add last_seen column
3. `supabase/migrations/003_message_reactions.sql` - Add message_reactions table

## 2. Create Storage Bucket

1. Go to **Storage** in your Supabase dashboard
2. Click **New bucket**
3. Name: `chat-images`
4. **Public bucket**: ✅ (checked) - This allows public access to images
5. Click **Create bucket**

## 3. Configure Storage Policies

**After creating the bucket**, run the storage policies migration:

1. Go to **SQL Editor** in your Supabase dashboard
2. Run the migration: `supabase/migrations/004_storage_policies.sql`

This will create all three required policies:
- Authenticated users can upload images
- Authenticated users can read images  
- Users can delete their own images

**Alternative:** If you prefer to use the Policy Editor UI:
1. Go to **Storage** > **Policies** for `chat-images`
2. Click **New Policy** > **For full customization**
3. Copy and paste each policy from the migration file one at a time

## 4. Install Dependencies

```bash
npm install
```

This will install `emoji-picker-react` which is required for emoji support.

## 5. Test the Features

- **Emojis**: Click the smiley face icon in the message input
- **Reactions**: Hover over a message and click an emoji to react
- **Images**: Click the image icon to upload and share images

## Notes

- Images are limited to 1 MB per file
- Only JPG, PNG, and WebP formats are supported
- Images are stored in Supabase Storage, not the database
- Reactions update in real-time via Supabase Realtime

