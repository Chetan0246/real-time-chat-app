-- Add last_seen column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS last_seen TIMESTAMPTZ;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS profiles_last_seen_idx ON public.profiles(last_seen);

