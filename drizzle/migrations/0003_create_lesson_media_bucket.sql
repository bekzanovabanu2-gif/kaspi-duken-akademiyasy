-- Ensure lesson media storage bucket exists with the same limits as the uploader.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'lesson-media',
  'lesson-media',
  false,
  52428800,
  array['video/mp4','video/quicktime','video/webm','application/pdf','application/octet-stream']
)
on conflict (id) do update
set public = false,
    file_size_limit = 52428800,
    allowed_mime_types = excluded.allowed_mime_types;
