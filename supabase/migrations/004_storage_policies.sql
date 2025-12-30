-- Storage policies for chat-images bucket
-- Run this AFTER creating the 'chat-images' bucket in Supabase Storage

-- Policy 1: Allow authenticated users to upload images
CREATE POLICY IF NOT EXISTS "Authenticated users can upload images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'chat-images');

-- Policy 2: Allow authenticated users to read images
CREATE POLICY IF NOT EXISTS "Authenticated users can read images"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'chat-images');

-- Policy 3: Allow users to delete their own images
CREATE POLICY IF NOT EXISTS "Users can delete own images"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'chat-images' AND (storage.foldername(name))[1] = auth.uid()::text);

